using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Security.Cryptography;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace TesktopSetup {
    internal static class Program {
        private const string PackageHash = "e18570d37ac18b57a7f8cbc7873d203c483543e558d263a7b626df6b4474777a";
        private const string PackageFolder = "Tesktop_multitool_6_1_2";

        [STAThread]
        private static int Main(string[] args) {
            if (args.Length == 1 && args[0] == "--verify") {
                string work = null;
                try {
                    work = CreateWork();
                    Extract(work);
                    return 0;
                } catch { return 1; }
                finally { Cleanup(work); }
            }
            // Explicit CI smoke-test mode, never used for ordinary launches.
            if (args.Length == 1 && args[0] == "--test-install") {
                try { Install(false); return 0; } catch { return 1; }
            }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            using (var form = new InstallerWindow()) Application.Run(form);
            return 0;
        }

        internal static string CreateWork() {
            string path = Path.Combine(Path.GetTempPath(), "TesktopSetup-" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(path);
            return path;
        }

        internal static void Cleanup(string path) {
            if (path == null) return;
            try { Directory.Delete(path, true); } catch { /* only our temporary folder */ }
        }

        internal static void Extract(string work) {
            using (var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("Tesktop.Package.zip")) {
                if (stream == null) throw new InvalidDataException("Пакет установки отсутствует.");
                using (var sha = SHA256.Create()) {
                    var hash = BitConverter.ToString(sha.ComputeHash(stream)).Replace("-", "").ToLowerInvariant();
                    if (hash != PackageHash) throw new InvalidDataException("Контрольная сумма пакета не совпадает.");
                }
                stream.Position = 0;
                string prefix = Path.GetFullPath(work) + Path.DirectorySeparatorChar;
                using (var archive = new ZipArchive(stream, ZipArchiveMode.Read, true)) {
                    long size = 0;
                    foreach (var entry in archive.Entries) {
                        if (entry.FullName.IndexOf(':') >= 0 || !entry.FullName.StartsWith(PackageFolder + "/", StringComparison.Ordinal))
                            throw new InvalidDataException("Недопустимый путь в архиве.");
                        string target = Path.GetFullPath(Path.Combine(work, entry.FullName));
                        if (!target.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
                            throw new InvalidDataException("Недопустимый путь в архиве.");
                        size = checked(size + entry.Length);
                        if (size > 50000000) throw new InvalidDataException("Пакет слишком большой.");
                        if (entry.Name.Length == 0) { Directory.CreateDirectory(target); continue; }
                        Directory.CreateDirectory(Path.GetDirectoryName(target));
                        using (var input = entry.Open())
                        using (var output = new FileStream(target, FileMode.CreateNew, FileAccess.Write, FileShare.None)) {
                            input.CopyTo(output);
                        }
                    }
                }
            }
            if (!File.Exists(Path.Combine(work, PackageFolder, "Install.ps1")) ||
                !File.Exists(Path.Combine(work, PackageFolder, "Manifest.json")) ||
                !File.Exists(Path.Combine(work, PackageFolder, "OnlineUpdateBridge.cs")))
                throw new InvalidDataException("Пакет установки неполный.");
        }

        internal static string Install(bool launch) {
            string work = null;
            try {
                work = CreateWork();
                Extract(work);
                string ps = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.System), "WindowsPowerShell", "v1.0", "powershell.exe");
                string script = Path.Combine(work, PackageFolder, "Install.ps1");
                var start = new ProcessStartInfo {
                    FileName = ps, Arguments = "-NoProfile -STA -ExecutionPolicy RemoteSigned -File \"" + script + "\"" + (launch ? "" : " -NoLaunch"),
                    WorkingDirectory = work, UseShellExecute = false, CreateNoWindow = true,
                    RedirectStandardOutput = true, RedirectStandardError = true
                };
                using (var p = Process.Start(start)) {
                    Task<string> stdout = p.StandardOutput.ReadToEndAsync();
                    Task<string> stderr = p.StandardError.ReadToEndAsync();
                    p.WaitForExit();
                    Task.WaitAll(stdout, stderr);
                    if (p.ExitCode != 0) throw new InvalidOperationException("Установка не завершена. Закрой все окна Tesktop и повтори установку.\r\n" + stdout.Result + "\r\n" + stderr.Result);
                }
                string manifest = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "DesktopBannerWidget", "App", "Manifest.json");
                if (!File.Exists(manifest)) throw new IOException("Не удалось найти установленную программу.");
                return "Tesktop установлен. Ярлык с бриллиантом создан на рабочем столе.";
            } finally { Cleanup(work); }
        }
    }

    internal sealed class InstallerWindow : Form {
        private readonly Button install;
        private readonly Button cancel;
        private readonly CheckBox launch;
        private readonly Label status;
        private readonly ProgressBar progress;
        private bool busy;

        internal InstallerWindow() {
            Text = "Tesktop Multitool — установка";
            ClientSize = new Size(480, 345);
            AutoScaleMode = AutoScaleMode.Dpi;
            StartPosition = FormStartPosition.CenterScreen;
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            MinimizeBox = false;
            BackColor = Color.FromArgb(25, 25, 30);
            ForeColor = Color.WhiteSmoke;
            Font = new Font("Segoe UI", 10F);
            try { Icon = System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch {}
            var heading = LabelAt("Tesktop Multitool", 23, 23, 430, 42, 23F, FontStyle.Bold);
            var version = LabelAt("6.1.2 Diamond Badges  •  Установка для Windows", 25, 69, 430, 25, 10F, FontStyle.Regular);
            version.ForeColor = Color.FromArgb(169, 221, 239);
            var help = LabelAt("Закрой открытые инструменты Tesktop. Установщик сохранит существующие данные, создаст ярлык и подключит основной канал обновлений.", 25, 108, 430, 67, 10F, FontStyle.Regular);
            help.ForeColor = Color.Gainsboro;
            launch = new CheckBox { Text = "Запустить Tesktop после установки", Checked = true, Location = new Point(25, 174), Size = new Size(430, 27), ForeColor = Color.WhiteSmoke };
            Controls.Add(launch);
            status = LabelAt("Готово к установке", 25, 211, 430, 34, 10F, FontStyle.Regular);
            progress = new ProgressBar { Location = new Point(25, 252), Size = new Size(430, 8), Visible = false, Style = ProgressBarStyle.Marquee };
            Controls.Add(progress);
            install = new Button { Text = "Установить", Location = new Point(262, 280), Size = new Size(193, 42), BackColor = Color.FromArgb(218, 243, 251), ForeColor = Color.FromArgb(21, 28, 33), FlatStyle = FlatStyle.Flat };
            install.FlatAppearance.BorderSize = 0;
            cancel = new Button { Text = "Отмена", Location = new Point(25, 280), Size = new Size(150, 42), FlatStyle = FlatStyle.Flat, BackColor = Color.FromArgb(46, 46, 55), ForeColor = Color.WhiteSmoke };
            cancel.FlatAppearance.BorderColor = Color.FromArgb(75, 75, 85);
            Controls.Add(install);
            Controls.Add(cancel);
            AcceptButton = install;
            cancel.Click += delegate { Close(); };
            install.Click += async delegate {
                busy = true;
                install.Enabled = cancel.Enabled = launch.Enabled = false;
                progress.Visible = true;
                status.Text = "Устанавливаю Tesktop…";
                bool run = launch.Checked;
                try {
                    string result = await Task.Run(() => Program.Install(run));
                    status.Text = "Установка завершена.";
                    MessageBox.Show(this, result, "Tesktop Multitool", MessageBoxButtons.OK, MessageBoxIcon.Information);
                    busy = false;
                    Close();
                } catch (Exception ex) {
                    status.Text = "Ошибка установки.";
                    MessageBox.Show(this, ex.Message, "Tesktop Multitool", MessageBoxButtons.OK, MessageBoxIcon.Error);
                } finally {
                    busy = false;
                    if (!IsDisposed) { install.Enabled = cancel.Enabled = launch.Enabled = true; progress.Visible = false; }
                }
            };
            FormClosing += (sender, e) => { if (busy) e.Cancel = true; };
        }

        private Label LabelAt(string text, int x, int y, int width, int height, float size, FontStyle style) {
            var label = new Label { Text = text, Location = new Point(x, y), Size = new Size(width, height), Font = new Font("Segoe UI", size, style), ForeColor = Color.WhiteSmoke };
            Controls.Add(label); return label;
        }
    }
}

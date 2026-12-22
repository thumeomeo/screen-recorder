# Tao shortcut "Screen Recorder" (co icon) ngay trong thu muc du an.
$root = Split-Path $PSScriptRoot -Parent
$s = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $root 'Screen Recorder.lnk'))
$s.TargetPath = Join-Path $root 'node_modules\electron\dist\electron.exe'
$s.Arguments = "`"$root`""
$s.WorkingDirectory = $root
$s.IconLocation = (Join-Path $root 'app\orb.ico') + ',0'
$s.Save()
"Created: $(Join-Path $root 'Screen Recorder.lnk')"

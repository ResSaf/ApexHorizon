# Tries the installer on a real Windows: install, start, see the start menu, then install again over a running game, as an update does.
param([string]$from, [string]$version)
$ErrorActionPreference = 'Stop'; $setup = (Resolve-Path "$from/Apex-Horizon-Windows-Setup.exe").Path; $dir = "$env:LOCALAPPDATA\Programs\Apex Horizon"; $exe = "$dir\Apex Horizon.exe"; $log = "$PWD\game.log"
$how = "--remote-debugging-port=9333 --enable-unsafe-swiftshader --ignore-gpu-blocklist --enable-logging=file --log-file=`"$log`"" # no graphics card here: the processor draws
function Games { @(Get-Process | Where-Object { $_.Path -eq $exe }) }
function Page { try { $all = Invoke-RestMethod http://127.0.0.1:9333/json/list -TimeoutSec 5; foreach ($q in $all) { if ($q.type -eq 'page') { return $q } } } catch { } }
function Picture([string]$name) { Add-Type -AssemblyName System.Windows.Forms, System.Drawing; $s = [Windows.Forms.Screen]::PrimaryScreen.Bounds; $m = [Drawing.Bitmap]::new($s.Width, $s.Height); [Drawing.Graphics]::FromImage($m).CopyFromScreen(0, 0, 0, 0, $m.Size); $m.Save("$PWD\$name.png") }
function Broken { if (Test-Path $log) { Get-Content $log | Select-String 'CONSOLE.*(Uncaught|Failed to)' | Select-Object -First 3 } }
function Ask($page, [string]$js) { # runs a line in the game and returns its answer
  $s = [Net.WebSockets.ClientWebSocket]::new(); $no = [Threading.CancellationToken]::None; $s.ConnectAsync([Uri]$page.webSocketDebuggerUrl, $no).Wait()
  $b = [Text.Encoding]::UTF8.GetBytes((@{ id = 1; method = 'Runtime.evaluate'; params = @{ expression = $js; returnByValue = $true; awaitPromise = $true } } | ConvertTo-Json -Depth 5)); $s.SendAsync([ArraySegment[byte]]::new($b), 'Text', $true, $no).Wait()
  $buf = [byte[]]::new(1MB); $text = ''; do { $r = $s.ReceiveAsync([ArraySegment[byte]]::new($buf), $no).Result; $text += [Text.Encoding]::UTF8.GetString($buf, 0, $r.Count) } until ($r.EndOfMessage); $s.Dispose(); ($text | ConvertFrom-Json).result.result.value }
function Wait-For([string]$what, [int]$seconds, [scriptblock]$test) { $t = Get-Date; while (((Get-Date) - $t).TotalSeconds -lt $seconds) { if (& $test) { "ok: $what, after $([int]((Get-Date) - $t).TotalSeconds) s"; return }; if ($b = Broken) { Picture 'broken'; throw "failed: $what. The game says: $b" }; Start-Sleep 2 }; Picture 'broken'; throw "failed: $what, after $seconds s" }

$p = Start-Process $setup '/S' -PassThru; if (-not $p.WaitForExit(300000)) { throw 'the installer never finished' }; if ($p.ExitCode) { throw "the installer said $($p.ExitCode)" }
foreach ($f in $exe, "$dir\resources\app.asar", "$dir\Uninstall.exe", "$([Environment]::GetFolderPath('Desktop'))\Apex Horizon.lnk") { if (-not (Test-Path $f)) { throw "missing: $f" } }; 'ok: installed'
Start-Process $exe $how
Wait-For 'the start menu shows' 600 { $q = Page; $q -and (Ask $q 'document.body.innerText') -match 'Start driving' }
$q = Page; $seen = Ask $q 'updates.version'; if ($seen -ne $version) { throw "the game says version $seen, not $version" }; "ok: the game says version $seen"
$answer = Ask $q "updates.check().then(q => JSON.stringify(q))"; if ($answer -ne 'null') { throw "it offers an update to itself: $answer" }; 'ok: no update offered to the newest version'
Ask $q "localStorage.tried = 'kept'" | Out-Null; Start-Sleep 3
Picture 'start-menu'
# the update: the installer starts first, the game closes a moment later, and the new one starts by itself
$old = (Games).Id; Start-Process $setup; Start-Sleep 6; if (-not (Games)) { throw 'the installer closed the game itself' }; Ask $q 'setTimeout(() => window.close(), 50)' | Out-Null
Wait-For 'the updated game starts by itself' 300 { $n = Games; $n -and -not ($n | Where-Object { $old -contains $_.Id }) }
Games | Stop-Process -Force; Start-Sleep 3
Start-Process $exe $how; Wait-For 'it still starts' 600 { $q = Page; $q -and (Ask $q 'document.body.innerText') -match 'Start driving' }
if ((Ask (Page) 'localStorage.tried') -ne 'kept') { throw 'the saved game was lost' }; 'ok: the saved game is kept'; Games | Stop-Process -Force

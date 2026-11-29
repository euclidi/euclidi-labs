param([ValidateRange(0,3)][int]$Slot=0,[ValidateRange(1,60)][int]$Seconds=10,[string]$Output=(Join-Path (Get-Location) ('ginput-xinput-'+(Get-Date -Format 'yyyyMMdd-HHmmss')+'.csv')),[switch]$SelfTest,[switch]$CaptureOnly)
$ErrorActionPreference='Stop'
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class GInputNative {
 [StructLayout(LayoutKind.Sequential)] public struct Pad { public ushort Buttons; public byte LT,RT; public short LX,LY,RX,RY; }
 [StructLayout(LayoutKind.Sequential)] public struct State { public uint Packet; public Pad Gamepad; }
 [DllImport("xinput1_4.dll",EntryPoint="XInputGetState")] static extern uint Get14(uint i,out State s);
 [DllImport("xinput9_1_0.dll",EntryPoint="XInputGetState")] static extern uint Get91(uint i,out State s);
 public static uint Read(uint i,out State s) { try { return Get14(i,out s); } catch(DllNotFoundException) { return Get91(i,out s); } catch(EntryPointNotFoundException) { return Get91(i,out s); } }
 public static double Norm(short v) { return v<0?v/32768.0:v/32767.0; }
 public static double Radius(short x,short y) { return Math.Sqrt(Norm(x)*Norm(x)+Norm(y)*Norm(y)); }
}
'@
if($SelfTest) {
 if([Runtime.InteropServices.Marshal]::SizeOf([type]'GInputNative+Pad') -ne 12){throw 'Incorrect GAMEPAD layout'}
 if([Runtime.InteropServices.Marshal]::SizeOf([type]'GInputNative+State') -ne 16){throw 'Incorrect STATE layout'}
 if([GInputNative]::Norm(-32768) -ne -1 -or [GInputNative]::Norm(32767) -ne 1){throw 'Normalization failed'}
 Write-Host 'PASS: native layout and normalization'; exit 0
}
Write-Host 'GINPUT / Euclidi Labs - direct XInput monitor'
for($i=0;$i -lt 4;$i++){ $s=New-Object 'GInputNative+State'; if([GInputNative]::Read([uint32]$i,[ref]$s) -eq 0){Write-Host "Connected slot $i"} }
$s=New-Object 'GInputNative+State'
if([GInputNative]::Read([uint32]$Slot,[ref]$s) -ne 0){throw "No controller in XInput slot $Slot. Try -Slot 1, 2 or 3."}
$path=[IO.Path]::GetFullPath($Output)
if([IO.File]::Exists($path)){throw 'Output file already exists; choose a new -Output path.'}
if(-not $CaptureOnly){
Write-Host 'Move sticks. Press Enter to start resting test, Q to quit.'
while($true){
 if([GInputNative]::Read([uint32]$Slot,[ref]$s) -ne 0){throw 'Controller disconnected'}
 $p=$s.Gamepad
 $l=[GInputNative]::Radius($p.LX,$p.LY);$r=[GInputNative]::Radius($p.RX,$p.RY)
 $line=('L {0,6} {1,6} {2,7:P2} | R {3,6} {4,6} {5,7:P2} | LT {6,3} RT {7,3} | {8:X4}' -f $p.LX,$p.LY,$l,$p.RX,$p.RY,$r,$p.LT,$p.RT,$p.Buttons)
 Write-Host ([string][char]13+$line) -NoNewline
 if([Console]::KeyAvailable){$k=[Console]::ReadKey($true);if($k.Key -eq 'Enter'){break};if($k.Key -eq 'Q'){exit}}
 Start-Sleep -Milliseconds 16
}
}
Write-Host ''
Write-Host "Release sticks. Recording starts in 3 seconds; hands off for $Seconds seconds."
Start-Sleep -Seconds 3
$rows=New-Object 'System.Collections.Generic.List[string]'
$rows.Add('ms,slot,lx,ly,rx,ry,lt,rt,buttons')
$clock=[Diagnostics.Stopwatch]::StartNew();$peakL=0.0;$peakR=0.0
while($clock.Elapsed.TotalSeconds -lt $Seconds){
 if([GInputNative]::Read([uint32]$Slot,[ref]$s) -ne 0){throw 'Capture cancelled: disconnected'}
 $p=$s.Gamepad;$l=[GInputNative]::Radius($p.LX,$p.LY);$r=[GInputNative]::Radius($p.RX,$p.RY)
 $peakL=[Math]::Max($peakL,$l);$peakR=[Math]::Max($peakR,$r)
 $rows.Add(('{0},{1},{2},{3},{4},{5},{6},{7},{8}' -f $clock.ElapsedMilliseconds,$Slot,$p.LX,$p.LY,$p.RX,$p.RY,$p.LT,$p.RT,$p.Buttons))
 Write-Host ([string][char]13+('Remaining {0,5:N1}s | L {1,7:P2} | R {2,7:P2}   ' -f [Math]::Max(0,$Seconds-$clock.Elapsed.TotalSeconds),$l,$r)) -NoNewline
 Start-Sleep -Milliseconds 16
}
Write-Host ''
if([IO.File]::Exists($path)){throw 'Output file already exists; capture not saved.'}
[IO.File]::WriteAllLines($path,$rows.ToArray(),(New-Object Text.UTF8Encoding($false)))
Write-Host ('Peak L {0:P2} | Peak R {1:P2}' -f $peakL,$peakR)
Write-Host "Saved $path. Import this CSV into the GINPUT browser page."

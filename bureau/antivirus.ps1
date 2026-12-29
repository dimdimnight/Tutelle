# Passe des fichiers à l'antivirus de Windows, à jour et avec son contrôle en ligne. Échoue s'il signale quelque chose.
param([Parameter(Mandatory)][string[]]$Chemins)
$ErrorActionPreference = 'Continue'
Set-MpPreference -DisableRealtimeMonitoring $false -MAPSReporting Advanced -SubmitSamplesConsent SendSafeSamples
(Get-MpPreference).ExclusionPath | Where-Object { $_ } | ForEach-Object { Remove-MpPreference -ExclusionPath $_ }
# Defender redémarre après un changement de réglage : on insiste un peu
for ($i = 1; $i -le 5; $i++) { try { Update-MpSignature -ErrorAction Stop; break } catch { "Définitions, essai $i : $($_.Exception.Message)"; Start-Sleep 8 } }
$s = Get-MpComputerStatus; "Defender : actif $($s.AntivirusEnabled), temps réel $($s.RealTimeProtectionEnabled), définitions $($s.AntivirusSignatureVersion) du $($s.AntivirusSignatureLastUpdated)"
$mp = Get-ChildItem "$env:ProgramData\Microsoft\Windows Defender\Platform\*\MpCmdRun.exe", "$env:ProgramFiles\Windows Defender\MpCmdRun.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
function Passer($f) { & $mp -Scan -ScanType 3 -File $f -DisableRemediation | Out-Host; $LASTEXITCODE }
# Témoin : le fichier d'essai standard des antivirus (EICAR, sans danger) doit être vu, sinon ce contrôle ne prouve rien
$t = Join-Path $env:TEMP 'temoin.txt'; $essai = 'X5O!P%@AP[4\PZX54(P^)7CC)7}$EICAR-' + 'STANDARD-ANTIVIRUS-TEST-FILE!$H+H*'
$vu = $false
try { [IO.File]::WriteAllText($t, $essai); Start-Sleep 2; $vu = !(Test-Path $t) -or ((Passer $t) -eq 2) -or !(Test-Path $t) } catch { $vu = $true }
Remove-Item $t -ErrorAction SilentlyContinue
if (!$vu) { Write-Host "::error::L'antivirus n'a pas vu le fichier témoin : contrôle sans valeur"; exit 3 }
'Témoin vu : le contrôle fonctionne'
$mal = 0
foreach ($c in $Chemins) { $r = Passer (Resolve-Path $c).Path; "$c : $(if ($r) { "SIGNALÉ (code $r)" } else { 'rien signalé' })"; if ($r) { $mal = 1 } }
$autres = Get-MpThreat | Where-Object { $_.ThreatName -notmatch 'EICAR' }
if ($autres) { $autres | Select-Object ThreatName, Resources | Format-List | Out-Host; $mal = 1 }
exit $mal

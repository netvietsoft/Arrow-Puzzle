# NextAI Arrow Puzzle — Automated Wireless ADB Pair, Connect, Reverse & Deploy Script for SAMSUNG A50
param(
    [string]$DeviceIp = "192.168.1.2",
    [int]$ConnectPort = 35977,
    [int]$PairPort = 28721,
    [string]$PairCode = "741742",
    [int]$BackendPort = 3480
)

$Adb = "E:\AndroidSDK\platform-tools\adb.exe"
$Apk = Join-Path $PSScriptRoot "..\apps\android\build\outputs\apk\debug\android-debug.apk"

Write-Host "[NextAI Device Deployer] Pairing with $DeviceIp`:$PairPort using code $PairCode..."
& $Adb pair "$DeviceIp`:$PairPort" $PairCode

Write-Host "[NextAI Device Deployer] Connecting to $DeviceIp`:$ConnectPort..."
& $Adb connect "$DeviceIp`:$ConnectPort"

& $Adb devices -l
& $Adb -s "$DeviceIp`:$ConnectPort" reverse "tcp:$BackendPort" "tcp:$BackendPort"
& $Adb -s "$DeviceIp`:$ConnectPort" install -r $Apk
& $Adb -s "$DeviceIp`:$ConnectPort" shell am start -n "com.nextai.technology.arrowpuzzle/.MainActivity"

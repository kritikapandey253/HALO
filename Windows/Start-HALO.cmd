@echo off
setlocal
cd /d "%~dp0"
set "NET=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319"
if not exist "%NET%\csc.exe" set "NET=%SystemRoot%\Microsoft.NET\Framework\v4.0.30319"
if not exist "%NET%\csc.exe" goto error
"%NET%\csc.exe" /nologo /optimize+ /target:winexe /platform:anycpu /codepage:65001 /out:HALO.exe /r:Microsoft.CSharp.dll /r:System.dll /r:System.Core.dll /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.Web.Extensions.dll Halo.cs
if errorlevel 1 goto error
start "" /wait HALO.exe --test
if errorlevel 1 goto error
start "" HALO.exe
exit /b 0
:error
echo Build failed. Check .NET Framework 4.8 and compiler output.
if not defined CI pause
exit /b 1

; One file: double-click it, and the game is installed for that user, with a desktop shortcut. No administrator rights needed.
Unicode true
!define NAME "LIBRACE"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\LIBRACE-fork"
Name "${NAME}"
OutFile "..\dist\LIBRACE-Windows-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\LIBRACE"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 32
Icon "icon.ico"
UninstallIcon "icon.ico"
BrandingText "Unofficial Windows build. Game by itsmesherry"
AutoCloseWindow true
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles
!include x64.nsh
!include WinVer.nsh
Function .onInit
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_ICONSTOP "The game needs 64-bit Windows 10 or later."
    Abort
  ${EndIf}
FunctionEnd
Section
  SetOutPath "$INSTDIR"
  ClearErrors
  File /r "..\dist\win-unpacked\*.*"
  ${If} ${Errors}
    MessageBox MB_ICONSTOP "Some files could not be written. Close the game if it is running, check that the disk has 1 GB free, and try again."
    Abort
  ${EndIf}
  CreateShortcut "$DESKTOP\LIBRACE.lnk" "$INSTDIR\LIBRACE.exe"
  CreateShortcut "$SMPROGRAMS\LIBRACE.lnk" "$INSTDIR\LIBRACE.exe"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "${NAME} (unofficial Windows build)"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\LIBRACE.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
  IfSilent +2
  Exec '"$INSTDIR\LIBRACE.exe"'
SectionEnd
Section "Uninstall"
  Delete "$DESKTOP\LIBRACE.lnk"
  Delete "$SMPROGRAMS\LIBRACE.lnk"
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.dll"
  Delete "$INSTDIR\*.pak"
  Delete "$INSTDIR\*.bin"
  Delete "$INSTDIR\*.dat"
  Delete "$INSTDIR\*.json"
  Delete "$INSTDIR\*.txt"
  Delete "$INSTDIR\*.html"
  Delete "$INSTDIR\LIBRACE.exe"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${KEY}"
SectionEnd

[Setup]
AppName=K4Petcare PrintAgent
    AppVersion=1.0.0
DefaultDirName={autopf}\K4Petcare\PrintAgent
    DefaultGroupName=K4Petcare PrintAgent
    OutputBaseFilename=Setup-K4Petcare-PrintAgent-win-x64
Compression=lzma2
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=admin
UninstallDisplayIcon={app}\PrintAgent.exe

    [Files]
Source: "..\bin\Release\net10.0\win-x64\publish\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

    [Run]
Filename: "{sys}\sc.exe"; Parameters: "stop K4PetcarePrintAgent"; Flags: runhidden; Check: ServiceExists
Filename: "{sys}\sc.exe"; Parameters: "delete K4PetcarePrintAgent"; Flags: runhidden; Check: ServiceExists
Filename: "{sys}\sc.exe"; Parameters: "create K4PetcarePrintAgent binPath= ""\""{app}\PrintAgent.exe\"""" start= auto DisplayName= ""K4Petcare PrintAgent"""; Flags: runhidden waituntilterminated
Filename: "{sys}\sc.exe"; Parameters: "description K4PetcarePrintAgent ""Layanan bridge cetak struk K4Petcare untuk printer thermal."""; Flags: runhidden waituntilterminated
Filename: "{sys}\sc.exe"; Parameters: "failure K4PetcarePrintAgent reset= 86400 actions= restart/5000/restart/5000/restart/5000"; Flags: runhidden waituntilterminated
Filename: "{sys}\sc.exe"; Parameters: "start K4PetcarePrintAgent"; Flags: runhidden waituntilterminated

    [UninstallRun]
Filename: "{sys}\sc.exe"; Parameters: "stop K4PetcarePrintAgent"; Flags: runhidden waituntilterminated
Filename: "{sys}\sc.exe"; Parameters: "delete K4PetcarePrintAgent"; Flags: runhidden waituntilterminated

    [Code]
function ServiceExists: Boolean;
var
ResultCode: Integer;
begin
Result := Exec(ExpandConstant('{sys}\sc.exe'), 'query K4PetcarePrintAgent', '', SW_HIDE, ewWaitUntilTerminated, ResultCode) and (ResultCode = 0);
end;
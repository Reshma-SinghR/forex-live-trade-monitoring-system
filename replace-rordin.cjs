const fs = require('fs');

let hcCode = fs.readFileSync('components/HighConfluenceView.tsx', 'utf8');

hcCode = hcCode.replace(/Rordin/g, 'Tournament');
hcCode = hcCode.replace(/rordin/g, 'tournament');
hcCode = hcCode.replace(/RORDIN/g, 'TOURNAMENT');
hcCode = hcCode.replace(/executeTournamentProtocol/g, 'executeTournamentSystem');
hcCode = hcCode.replace(/Max Protocol/g, 'Diagnostic');
hcCode = hcCode.replace(/Luca Protocol/g, 'Diagnostic');

fs.writeFileSync('components/HighConfluenceView.tsx', hcCode);

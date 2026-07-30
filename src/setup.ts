import { createRadarSheet } from "./sheet.js";

const id = await createRadarSheet("Competitor Radar: Findings Log");
console.log("Created your findings log spreadsheet.");
console.log(`  ID:  ${id}`);
console.log(`  URL: https://docs.google.com/spreadsheets/d/${id}`);
console.log("");
console.log("Add this line to your .env:");
console.log(`  RADAR_SHEET_ID=${id}`);

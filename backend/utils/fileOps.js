const fs = require('fs');
const path = require('path');

const readFile = (filePath) => {
    try {
        if (!fs.existsSync(filePath)) {
            // Create file if it doesn't exist
            fs.writeFileSync(filePath, JSON.stringify([]));
            return [];
        }
        const data = fs.readFileSync(filePath, 'utf8');
        return data ? JSON.parse(data) : [];
    } catch (err) {
        console.error(`Error reading file ${filePath}:`, err);
        return [];
    }
};

const writeFile = (filePath, data) => {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return true;
    } catch (err) {
        console.error(`Error writing file ${filePath}:`, err);
        return false;
    }
};

module.exports = { readFile, writeFile };

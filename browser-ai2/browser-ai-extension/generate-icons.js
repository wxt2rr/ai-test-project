const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');

async function generateIcons() {
  // Create icons directory if it doesn't exist
  const iconsDir = path.join(__dirname, 'src', 'icons');
  try {
    await fs.access(iconsDir);
  } catch (err) {
    await fs.mkdir(iconsDir);
  }

  // Create a simple blue square as the icon
  const createIcon = async (size) => {
    const svg = `
      <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#4a6cf7"/>
        <text x="50%" y="50%" font-family="Arial" font-size="${size/2}" fill="white" text-anchor="middle" dy=".3em">AI</text>
      </svg>
    `;
    
    await sharp(Buffer.from(svg))
      .png()
      .toFile(path.join(iconsDir, `icon${size}.png`));
    
    console.log(`Generated icon${size}.png`);
  };

  // Generate icons for all required sizes
  await Promise.all([
    createIcon(16),
    createIcon(48),
    createIcon(128)
  ]);

  console.log('All icons generated successfully!');
}

generateIcons().catch(console.error);
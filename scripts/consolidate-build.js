const fs = require('fs');
const path = require('path');

// Read the built HTML file
const htmlPath = path.join(__dirname, '../dist/index.html');

if (!fs.existsSync(htmlPath)) {
  console.log('No dist/index.html found. Run the build first.');
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, 'utf8');

// Find CSS file references and inline them
const cssMatches = html.match(/<link[^>]*href=(["|']?)([^"'\s>]*\.css)\1[^>]*>/g);

if (cssMatches) {
  let inlinedHtml = html;
  
  cssMatches.forEach(match => {
    // Extract the CSS filename from the href attribute (handles quoted and unquoted values)
    const hrefMatch = match.match(/href=(["|']?)([^"'\s>]*\.css)\1/);
    if (hrefMatch) {
      const cssRelativePath = hrefMatch[2];
      // Remove leading slash if present
      const cssFile = cssRelativePath.startsWith('/') ? cssRelativePath.slice(1) : cssRelativePath;
      const cssPath = path.join(__dirname, '../dist', cssFile);
      
      if (fs.existsSync(cssPath)) {
        // Read the CSS content
        const cssContent = fs.readFileSync(cssPath, 'utf8');
        
        // Replace the link tag with inline style
        const inlineStyle = `<style>${cssContent}</style>`;
        inlinedHtml = inlinedHtml.replace(match, inlineStyle);
        
        // Delete the CSS file
        fs.unlinkSync(cssPath);
        
        console.log(`Inlined ${cssFile} into HTML`);
      } else {
        console.log(`CSS file not found: ${cssPath}`);
      }
    }
  });
  
  // Write the updated HTML
  fs.writeFileSync(htmlPath, inlinedHtml);
  console.log('CSS successfully inlined into index.html');
} else {
  console.log('No external CSS files found to inline');
}

// Remove source map files
const distDir = path.join(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  const files = fs.readdirSync(distDir);
  files.forEach(file => {
    if (file.endsWith('.map')) {
      fs.unlinkSync(path.join(distDir, file));
      console.log(`Removed ${file}`);
    }
  });
}

console.log('Build consolidation complete!');

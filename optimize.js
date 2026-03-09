const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'index.html');
let html = fs.readFileSync(filePath, 'utf8');

// 1. Minify CSS
html = html.replace(/<style>([\s\S]*?)<\/style>/i, (match, p1) => {
    let css = p1;
    css = css.replace(/\/\*[\s\S]*?\*\//g, ''); // remove comments
    css = css.replace(/\n/g, ' '); // replace newlines with spaces
    css = css.replace(/\s+/g, ' '); // collapse spaces
    css = css.replace(/\s*([{}:;,])\s*/g, '$1'); // trim around separators
    return '<style>' + css.trim() + '</style>';
});

// 2. Preconnect fonts & Imgur
html = html.replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/i, (match) => {
    let preconnects = `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://i.imgur.com" crossorigin>
<link rel="dns-prefetch" href="https://i.imgur.com">
`;
    return preconnects.trim() + '\n' + match;
});

// 3. Lazy load images (exclude hero-img)
html = html.replace(/<img\s([^>]+)>/ig, (match, attrs) => {
    if (attrs.includes('id="hero-img"')) {
        let newAttrs = attrs;
        if (!newAttrs.includes('fetchpriority=')) {
            newAttrs = `fetchpriority="high" decoding="async" ` + newAttrs;
        }
        return `<img ${newAttrs}>`;
    }
    let newAttrs = attrs;
    if (!newAttrs.includes('loading="lazy"')) {
        newAttrs = `loading="lazy" decoding="async" ` + newAttrs;
    }
    return `<img ${newAttrs}>`;
});

// 4. Minify inline JS (Safe approach)
html = html.replace(/<script>([\s\S]*?)<\/script>/ig, (match, p1) => {
    let lines = p1.split('\n');
    lines = lines.map(line => line.trim()).filter(line => line.length > 0);
    return '<script>\n' + lines.join('\n') + '\n</script>';
});

// Write it back
fs.writeFileSync(filePath, html, 'utf8');
console.log('Optimized index.html successfully!');

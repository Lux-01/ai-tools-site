#!/usr/bin/env node
// Static site generator for AI Tool Scout

const fs = require('fs');
const path = require('path');

const siteConfig = JSON.parse(fs.readFileSync('./config.json', 'utf8'));

const htmlTemplate = (title, content, meta) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} | ${siteConfig.site.name}</title>
  <meta name="description" content="${meta.description || siteConfig.site.description}">
  <meta name="keywords" content="${meta.keywords || 'ai tools, productivity, automation, software reviews'}">
  
  <!-- Open Graph -->
  <meta property="og:type" content="article">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${meta.description}">
  
  <!-- Simple styles -->
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem 1rem;
      background: #fafafa;
    }
    header {
      text-align: center;
      padding: 2rem 0;
      border-bottom: 2px solid #e0e0e0;
      margin-bottom: 2rem;
    }
    header h1 {
      color: #2563eb;
      font-size: 2rem;
      margin-bottom: 0.5rem;
    }
    header p { color: #666; }
    main {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 { font-size: 2rem; margin-bottom: 1rem; color: #1a1a1a; }
    h2 { font-size: 1.5rem; margin: 1.5rem 0 0.75rem; color: #333; border-bottom: 2px solid #e0e0e0; padding-bottom: 0.5rem; }
    h3 { font-size: 1.25rem; margin: 1.25rem 0 0.5rem; color: #444; }
    p { margin-bottom: 1rem; }
    a { color: #2563eb; text-decoration: none; }
    a:hover { text-decoration: underline; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 1rem 0;
      background: white;
    }
    th, td {
      padding: 0.75rem;
      text-align: left;
      border-bottom: 1px solid #e0e0e0;
    }
    th {
      background: #f5f5f5;
      font-weight: 600;
    }
    tr:hover { background: #fafafa; }
    ul, ol {
      margin: 1rem 0;
      padding-left: 1.5rem;
    }
    li { margin-bottom: 0.5rem; }
    blockquote {
      border-left: 4px solid #2563eb;
      padding-left: 1rem;
      margin: 1rem 0;
      color: #555;
      font-style: italic;
    }
    code {
      background: #f4f4f4;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-family: 'Monaco', 'Consolas', monospace;
    }
    .cta-button {
      display: inline-block;
      background: #2563eb;
      color: white;
      padding: 0.75rem 1.5rem;
      border-radius: 6px;
      font-weight: 600;
      margin: 1rem 0;
    }
    .cta-button:hover { background: #1d4ed8; text-decoration: none; }
    footer {
      text-align: center;
      padding: 2rem;
      color: #666;
      font-size: 0.875rem;
      border-top: 1px solid #e0e0e0;
      margin-top: 2rem;
    }
    .affiliate-disclaimer {
      background: #fef3c7;
      padding: 1rem;
      border-radius: 6px;
      font-size: 0.875rem;
      margin: 1rem 0;
    }
  </style>
  
  <!-- Analytics placeholder -->
  <!-- Add Google Analytics or Plausible here -->
</head>
<body>
  <header>
    <h1>🎯 ${siteConfig.site.name}</h1>
    <p>${siteConfig.site.description}</p>
  </header>
  <main>
    ${content}
  </main>
  <footer>
    <p>© 2026 ${siteConfig.site.name}. Some links are affiliate links.</p>
    <p>Honest reviews. No BS. Results may vary.</p>
  </footer>
</body>
</html>`;

// Simple markdown to HTML converter
function markdownToHtml(markdown) {
  return markdown
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\[(.*?)]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>')
    .replace(/^\|(.+)\|$/gm, (match) => {
      const cells = match.slice(1, -1).split('|').map(c => c.trim());
      return '<tr>' + cells.map(c => `<td>${c}</td>`).join('') + '</tr>';
    })
    .replace(/^\- (.*$)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n)+/g, '<ul>$1</ul>\n')
    .replace(/^\> (.*$)/gm, '<blockquote>$1</blockquote>')
    .replace(/^---$/gm, '<hr>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^([^<].*)/gm, '<p>$1')
    .replace(/\n\t*/g, ' ');
}

// Build pages
const contentDir = './content';
const siteDir = './site';

fs.mkdirSync(siteDir, { recursive: true });

// Generate index page
const articles = fs.readdirSync(contentDir).filter(f => f.endsWith('.md'));
const articleList = articles.map(f => {
  const title = f.replace('.md', '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  return `<li><a href="${f.replace('.md', '.html')}">${title}</a></li>`;
}).join('\n');

const indexContent = `
<h1>AI Tool Reviews You Can Trust</h1>
<p>Real testing. Honest opinions. No affiliate-peddled garbage.</p>

<h2>Latest Reviews</h2>
<ul>
${articleList}
</ul>

<div class="affiliate-disclaimer">
<strong>Disclosure:</strong> I test these tools personally. Some links earn commissions at no cost to you.
</div>
`;

fs.writeFileSync(path.join(siteDir, 'index.html'), htmlTemplate('Home', indexContent, {
  description: 'Unbiased AI tool reviews for productivity',
  keywords: 'ai tools, reviews, productivity, automation'
}));

// Generate article pages
articles.forEach(file => {
  const markdown = fs.readFileSync(path.join(contentDir, file), 'utf8');
  const html = markdownToHtml(markdown);
  const title = file.replace('.md', '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  
  fs.writeFileSync(path.join(siteDir, file.replace('.md', '.html')), htmlTemplate(title, html, {
    description: `Honest review of ${title}`,
    keywords: `${title}, ai tools, review, 2026`
  }));
  
  console.log(`Built: ${file.replace('.md', '.html')}`);
});

console.log(`\nSite built: ${siteDir}/`);
console.log('Next: Deploy to GitHub Pages or Netlify');

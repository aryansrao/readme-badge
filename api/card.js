const fetch = require('node-fetch');

module.exports = async (req, res) => {
    const { username } = req.query;
    
    if (!username) {
        res.setHeader('Content-Type', 'image/svg+xml');
        return res.status(400).send(createErrorSVG('Username required'));
    }

    try {
        const [userData, reposData, avatarData] = await Promise.all([
            fetch(`https://api.github.com/users/${username}`).then(r => r.json()),
            fetch(`https://api.github.com/users/${username}/repos?per_page=100`).then(r => r.json()),
            fetch(`https://api.github.com/users/${username}`).then(r => r.json()).then(u => 
                fetch(u.avatar_url).then(r => r.buffer())
            )
        ]);

        if (userData.message === 'Not Found') {
            res.setHeader('Content-Type', 'image/svg+xml');
            return res.status(404).send(createErrorSVG('User not found'));
        }

        const avatarBase64 = `data:image/png;base64,${avatarData.toString('base64')}`;

        const languages = {};
        let totalStars = 0;
        let totalForks = 0;

        reposData.forEach(repo => {
            if (repo.language) languages[repo.language] = (languages[repo.language] || 0) + 1;
            totalStars += repo.stargazers_count;
            totalForks += repo.forks_count;
        });

        const topLangs = Object.entries(languages)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8);
        const total = topLangs.reduce((sum, [, count]) => sum + count, 0);

        const svg = createSVG(userData, totalStars, totalForks, topLangs, total, avatarBase64);

        res.setHeader('Content-Type', 'image/svg+xml');
        res.setHeader('Cache-Control', 'public, max-age=900, s-maxage=900'); // 15 min cache
        res.status(200).send(svg);
    } catch (error) {
        console.error('Error:', error);
        res.setHeader('Content-Type', 'image/svg+xml');
        res.status(500).send(createErrorSVG(error.message));
    }
};

function createErrorSVG(message) {
    return `<svg width="1408" height="672" xmlns="http://www.w3.org/2000/svg">
        <rect width="1408" height="672" fill="transparent"/>
        <text x="704" y="336" text-anchor="middle" fill="#ff4444" font-size="28" font-weight="700" font-family="sans-serif">
            ⚠️ ${escapeXml(message)}
        </text>
    </svg>`;
}

function createSVG(user, totalStars, totalForks, languages, total, avatarBase64) {
    const CARDS = {
        profile: { x: 20, y: 20, w: 330, h: 416 },
        stars: { x: 366, y: 20, w: 330, h: 200 },
        forks: { x: 712, y: 20, w: 330, h: 200 },
        repos: { x: 1058, y: 20, w: 330, h: 200 },
        followers: { x: 20, y: 452, w: 330, h: 200 },
        languages: { x: 366, y: 236, w: 1020, h: 416 }
    };

    const createCard = (card, label, value, subtitle, delay = 0) => `
        <rect x="${card.x}" y="${card.y}" width="${card.w}" height="${card.h}" rx="24" 
              fill="rgba(10,10,10,0.95)" stroke="rgba(255,255,255,0.08)" stroke-width="1" opacity="0">
            <animate attributeName="opacity" values="0;1" dur="0.6s" begin="${delay}s" fill="freeze"/>
        </rect>
        <text x="${card.x + 20}" y="${card.y + 40}" fill="#555" font-size="11" font-weight="700" 
              font-family="sans-serif" letter-spacing="1.8" opacity="0">
            <animate attributeName="opacity" values="0;1" dur="0.6s" begin="${delay + 0.05}s" fill="freeze"/>
            ${escapeXml(label)}
        </text>
        <text x="${card.x + card.w / 2}" y="${card.y + card.h / 2 + 10}" fill="#fff" font-size="62" 
              font-weight="900" font-family="sans-serif" text-anchor="middle" opacity="0">
            <animate attributeName="opacity" values="0;1" dur="0.6s" begin="${delay + 0.1}s" fill="freeze"/>
            ${value}
        </text>
        <text x="${card.x + card.w / 2}" y="${card.y + card.h / 2 + 43}" fill="#666" font-size="13" 
              font-weight="500" font-family="sans-serif" text-anchor="middle" opacity="0">
            <animate attributeName="opacity" values="0;1" dur="0.6s" begin="${delay + 0.15}s" fill="freeze"/>
            ${escapeXml(subtitle)}
        </text>
    `;

    const totalBarsHeight = languages.length * 42 - 10;
    const availableHeight = CARDS.languages.h - 60;
    const startY = CARDS.languages.y + 40 + (availableHeight - totalBarsHeight) / 2;

    const langBars = languages.map(([lang, count], i) => {
        const y = startY + (i * 42);
        const percentage = Math.round((count / total) * 100);
        const barWidth = CARDS.languages.w - 220;
        const fillWidth = (percentage / 100) * barWidth;

        return `
            <g opacity="0">
                <animate attributeName="opacity" values="0;1" dur="0.5s" begin="${0.6 + i * 0.06}s" fill="freeze"/>
                <text x="${CARDS.languages.x + 30}" y="${y}" fill="#888" font-size="17" font-weight="600" font-family="sans-serif">${escapeXml(lang)}</text>
                <rect x="${CARDS.languages.x + 150}" y="${y - 10}" width="${barWidth}" height="12" rx="6" fill="rgba(255,255,255,0.04)"/>
                <rect x="${CARDS.languages.x + 150}" y="${y - 10}" width="0" height="12" rx="6" fill="#fff">
                    <animate attributeName="width" from="0" to="${fillWidth}" dur="1s" begin="${0.6 + i * 0.06}s" fill="freeze"/>
                </rect>
                <text x="${CARDS.languages.x + CARDS.languages.w - 30}" y="${y}" fill="#555" font-size="16" font-weight="600" font-family="sans-serif" text-anchor="end">${percentage}%</text>
            </g>
        `;
    }).join('');

    const bio = user.bio ? (user.bio.length > 90 ? user.bio.slice(0, 90) + '...' : user.bio) : '';
    const bioLines = bio ? wrapText(bio, 28) : [];
    const displayName = (user.name || user.login).length > 14 ? (user.name || user.login).slice(0, 14) : (user.name || user.login);

    return `<svg width="1408" height="672" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <clipPath id="avatarClip">
                <rect x="${CARDS.profile.x + 20}" y="${CARDS.profile.y + 20}" width="110" height="110" rx="18"/>
            </clipPath>
        </defs>
        
        <!-- Transparent background -->
        <rect width="1408" height="672" fill="none"/>
        
        <!-- Profile Card -->
        <rect x="${CARDS.profile.x}" y="${CARDS.profile.y}" width="${CARDS.profile.w}" height="${CARDS.profile.h}" rx="24" fill="rgba(10,10,10,0.95)" stroke="rgba(255,255,255,0.08)" stroke-width="1">
            <animate attributeName="opacity" values="0;1" dur="0.6s" fill="freeze"/>
        </rect>
        
        <image x="${CARDS.profile.x + 20}" y="${CARDS.profile.y + 20}" width="110" height="110" 
               href="${avatarBase64}" clip-path="url(#avatarClip)" opacity="0">
            <animate attributeName="opacity" values="0;1" dur="0.6s" begin="0.1s" fill="freeze"/>
        </image>
        
        <text x="${CARDS.profile.x + 20}" y="${CARDS.profile.y + 170}" fill="#fff" font-size="30" font-weight="900" font-family="sans-serif" opacity="0">
            <animate attributeName="opacity" values="0;1" dur="0.6s" begin="0.2s" fill="freeze"/>
            ${escapeXml(displayName)}
        </text>
        <text x="${CARDS.profile.x + 20}" y="${CARDS.profile.y + 200}" fill="#666" font-size="16" font-weight="600" font-family="sans-serif" opacity="0">
            <animate attributeName="opacity" values="0;1" dur="0.6s" begin="0.25s" fill="freeze"/>
            @${escapeXml(user.login)}
        </text>
        ${bioLines.map((line, i) => `
            <text x="${CARDS.profile.x + 20}" y="${CARDS.profile.y + 240 + (i * 22)}" fill="#888" font-size="13" font-weight="400" font-family="sans-serif" opacity="0">
                <animate attributeName="opacity" values="0;1" dur="0.6s" begin="${0.3 + i * 0.05}s" fill="freeze"/>
                ${escapeXml(line)}
            </text>
        `).join('')}
        
        ${createCard(CARDS.stars, 'TOTAL STARS', totalStars, 'Across all repos', 0.15)}
        ${createCard(CARDS.forks, 'TOTAL FORKS', totalForks, 'Community engagement', 0.2)}
        ${createCard(CARDS.repos, 'REPOSITORIES', user.public_repos, 'Public repos', 0.25)}
        ${createCard(CARDS.followers, 'FOLLOWERS', user.followers, `${user.following} following`, 0.3)}
        
        <!-- Languages Card -->
        <rect x="${CARDS.languages.x}" y="${CARDS.languages.y}" width="${CARDS.languages.w}" height="${CARDS.languages.h}" rx="24" fill="rgba(10,10,10,0.95)" stroke="rgba(255,255,255,0.08)" stroke-width="1" opacity="0">
            <animate attributeName="opacity" values="0;1" dur="0.6s" begin="0.4s" fill="freeze"/>
        </rect>
        <text x="${CARDS.languages.x + 30}" y="${CARDS.languages.y + 40}" fill="#555" font-size="11" font-weight="700" font-family="sans-serif" letter-spacing="1.8" opacity="0">
            <animate attributeName="opacity" values="0;1" dur="0.6s" begin="0.45s" fill="freeze"/>
            TOP LANGUAGES
        </text>
        ${langBars}
    </svg>`;
}

function wrapText(text, maxLen) {
    const words = text.split(' ');
    const lines = [];
    let line = '';

    words.forEach(word => {
        if ((line + word).length <= maxLen) {
            line += (line ? ' ' : '') + word;
        } else {
            if (line) lines.push(line);
            line = word;
        }
    });

    if (line) lines.push(line);
    return lines.slice(0, 4);
}

function escapeXml(unsafe) {
    if (!unsafe) return '';
    return String(unsafe).replace(/[<>&'"]/g, (c) => {
        switch (c) {
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '&': return '&amp;';
            case '\'': return '&apos;';
            case '"': return '&quot;';
            default: return c;
        }
    });
}
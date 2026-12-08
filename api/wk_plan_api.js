module.exports = async (req, res) => {
    const queryIndex = req.url.indexOf('?');
    const queryString = queryIndex !== -1 ? req.url.slice(queryIndex) : '';
    const targetUrl = `https://plany.wieik.pk.edu.pl/lib/tpl/kiwiki/wk_plan_api.php${queryString}`;

    const fetchOptions = {
        method: req.method,
        headers: {
            'Accept': 'application/json, text/plain, */*',
            'User-Agent': 'Mozilla/5.0'
        }
    };

    if (req.method !== 'GET' && req.method !== 'HEAD' && req.body) {
        fetchOptions.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
        fetchOptions.headers['Content-Type'] = req.headers['content-type'] || 'application/json';
    }

    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 8000);
            const response = await fetch(targetUrl, { ...fetchOptions, signal: controller.signal });
            clearTimeout(timer);

            const contentType = response.headers.get('content-type') || 'application/json; charset=utf-8';
            const data = await response.text();

            if (!response.ok && attempt === 0) continue;

            res.setHeader('Content-Type', contentType);
            if (req.method === 'GET' && response.ok && data.trim().length > 2) {
                res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=86400');
            } else {
                res.setHeader('Cache-Control', 'no-store');
            }
            return res.status(response.status).send(data);
        } catch (err) {
            if (attempt === 1) {
                res.setHeader('Cache-Control', 'no-store');
                return res.status(502).json({ error: 'Błąd połączenia z API WIEiK PK' });
            }
        }
    }
};
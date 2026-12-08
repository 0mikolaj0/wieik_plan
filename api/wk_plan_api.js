module.exports = async (req, res) => {
    const queryIndex = req.url.indexOf('?');
    const queryString = queryIndex !== -1 ? req.url.slice(queryIndex) : '';
    const targetUrl = `https://plany.wieik.pk.edu.pl/lib/tpl/kiwiki/wk_plan_api.php${queryString}`;

    try {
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

        const response = await fetch(targetUrl, fetchOptions);
        const contentType = response.headers.get('content-type') || 'application/json; charset=utf-8';
        const data = await response.text();

        res.setHeader('Content-Type', contentType);
        if (req.method === 'GET') {
            res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=86400');
        }
        res.status(response.status).send(data);
    } catch (err) {
        res.status(500).json({ error: 'Błąd połączenia z API WIEiK PK' });
    }
};
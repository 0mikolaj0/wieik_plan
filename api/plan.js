module.exports = async (req, res) => {
    const id = req.query.id || 'start:plany';

    // Zabezpieczenie, żeby nikt nie wykorzystał Twojego serwera jako otwartego proxy
    if (!/^[a-zA-Z0-9:_\-\.]+$/.test(id)) {
        return res.status(400).send('Nieprawidłowy adres planu.');
    }

    const targetUrl = `https://plany.wieik.pk.edu.pl/doku.php?id=${encodeURIComponent(id)}`;

    try {
        const response = await fetch(targetUrl);
        if (!response.ok) {
            return res.status(response.status).send('Błąd pobierania danych z serwera PK.');
        }
        const html = await response.text();
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        // Cache na 5 minut - strona będzie ładować się błyskawicznie
        res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate');
        res.status(200).send(html);
    } catch (err) {
        res.status(500).send('Nie udało się połączyć z plany.wieik.pk.edu.pl');
    }
};
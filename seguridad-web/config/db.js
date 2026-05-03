const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'tramway.proxy.rlwy.net',
    user: 'root',
    password: 'lkKkyMbFBgyjBMmvXrCfhupLGVWGptqp',
    database: 'railway',
    port: 25014
});

connection.connect((err) => {
    if (err) {
        console.error('Error de conexión:', err);
        return;
    }
    console.log('Conectado a la base de datos en la nube');
});

module.exports = connection;
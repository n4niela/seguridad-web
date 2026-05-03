const express = require("express");
const session = require("express-session");
const bcrypt = require("bcrypt");
const db = require("./config/db");

const app = express();

function authMiddleware(req, res, next) {
    if (!req.session.user) {
        return res.send("Acceso denegado. Inicia sesión primero.");
    }
    next();
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: "secreto_super_seguro",
    resave: false,
    saveUninitialized: true,
  }),
);

app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Inicio</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                margin: 0;
            }
            .container {
                background: white;
                padding: 50px;
                border-radius: 10px;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                text-align: center;
                max-width: 500px;
            }
            h1 {
                color: #333;
                margin-bottom: 20px;
            }
            p {
                color: #666;
                font-size: 16px;
                margin-bottom: 30px;
            }
            a {
                display: inline-block;
                padding: 12px 30px;
                margin: 10px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                text-decoration: none;
                border-radius: 5px;
                transition: all 0.3s ease;
                font-weight: 600;
            }
            a:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
            }
            .status {
                display: inline-block;
                width: 12px;
                height: 12px;
                background-color: #4CAF50;
                border-radius: 50%;
                margin-right: 8px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1><span class="status"></span>Servidor Funcionando</h1>
            <p>Bienvenido al sistema de autenticación segura</p>
            <div>
                <a href="/login">Iniciar Sesión</a>
                <a href="/register">Registrarse</a>
            </div>
        </div>
    </body>
    </html>
  `);
});

app.get("/register", (req, res) => {
  res.sendFile(__dirname + "/views/register.html");
});

app.post("/register", async (req, res) => {
  const { username, password, rol } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql =
      "INSERT INTO usuarios (username, password, rol) VALUES (?, ?, ?)";
    db.query(sql, [username, hashedPassword, rol], (err, result) => {
      if (err) {
        console.error("ERROR SQL:", err);
        return res.send(`
          <!DOCTYPE html>
          <html>
          <head>
              <meta charset="UTF-8">
              <title>Error en Registro</title>
              <style>
                  body {
                      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                      min-height: 100vh;
                      display: flex;
                      justify-content: center;
                      align-items: center;
                      margin: 0;
                  }
                  .container {
                      background: white;
                      padding: 50px;
                      border-radius: 10px;
                      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                      text-align: center;
                      max-width: 500px;
                  }
                  h2 {
                      color: #f5576c;
                      margin-bottom: 15px;
                  }
                  p {
                      color: #666;
                      margin-bottom: 20px;
                  }
                  a {
                      display: inline-block;
                      padding: 10px 25px;
                      background: #f5576c;
                      color: white;
                      text-decoration: none;
                      border-radius: 5px;
                      transition: all 0.3s ease;
                  }
                  a:hover {
                      background: #d81e3e;
                  }
              </style>
          </head>
          <body>
              <div class="container">
                  <h2>❌ Error en el Registro</h2>
                  <p>${err.message}</p>
                  <a href="/register">Volver a intentar</a>
              </div>
          </body>
          </html>
        `);
      }

      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Registro Exitoso</title>
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%);
                    min-height: 100vh;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin: 0;
                }
                .container {
                    background: white;
                    padding: 50px;
                    border-radius: 10px;
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                    text-align: center;
                    max-width: 500px;
                }
                h2 {
                    color: #4CAF50;
                    margin-bottom: 15px;
                }
                p {
                    color: #666;
                    margin-bottom: 20px;
                }
                a {
                    display: inline-block;
                    padding: 10px 25px;
                    background: #4CAF50;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    transition: all 0.3s ease;
                }
                a:hover {
                    background: #45a049;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h2>Usuario Registrado Correctamente</h2>
                <p>Tu cuenta ha sido creada exitosamente como ${rol === 'admin' ? 'Administrador' : 'Usuario'}</p>
                <a href="/login">Ir a Iniciar Sesión</a>
            </div>
        </body>
        </html>
      `);
    });
  } catch (error) {
    console.error(error);
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="UTF-8">
          <title>Error</title>
          <style>
              body {
                  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                  min-height: 100vh;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  margin: 0;
              }
              .container {
                  background: white;
                  padding: 50px;
                  border-radius: 10px;
                  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                  text-align: center;
                  max-width: 500px;
              }
              h2 {
                  color: #f5576c;
              }
              a {
                  display: inline-block;
                  padding: 10px 25px;
                  background: #f5576c;
                  color: white;
                  text-decoration: none;
                  border-radius: 5px;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <h2>Error en el servidor</h2>
              <a href="/register">Volver a intentar</a>
          </div>
      </body>
      </html>
    `);
  }
});

app.get("/login", (req, res) => {
  res.sendFile(__dirname + "/views/login.html");
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const sql = "SELECT * FROM usuarios WHERE username = ?";

  db.query(sql, [username], async (err, results) => {
    if (err) {
      console.error(err);
      return res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Error</title>
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                    min-height: 100vh;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin: 0;
                }
                .container {
                    background: white;
                    padding: 50px;
                    border-radius: 10px;
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                    text-align: center;
                    max-width: 500px;
                }
                h2 { color: #f5576c; }
                a {
                    display: inline-block;
                    padding: 10px 25px;
                    background: #f5576c;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h2>Error en el servidor</h2>
                <a href="/login">Volver a intentar</a>
            </div>
        </body>
        </html>
      `);
    }

    if (results.length === 0) {
      db.query(
        "INSERT INTO bitacora (usuario, tipo_evento, ip) VALUES (?, ?, ?)",
        [username, "LOGIN_FAIL", req.ip],
      );

      return res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Acceso Denegado</title>
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                    min-height: 100vh;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin: 0;
                }
                .container {
                    background: white;
                    padding: 50px;
                    border-radius: 10px;
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                    text-align: center;
                    max-width: 500px;
                }
                h2 { color: #f5576c; margin-bottom: 15px; }
                p { color: #666; margin-bottom: 20px; }
                a {
                    display: inline-block;
                    padding: 10px 25px;
                    background: #f5576c;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    transition: all 0.3s ease;
                }
                a:hover { background: #d81e3e; }
            </style>
        </head>
        <body>
            <div class="container">
                <h2>Usuario No Existe</h2>
                <p>El usuario "${username}" no está registrado en el sistema</p>
                <a href="/login">Volver a intentar</a>
            </div>
        </body>
        </html>
      `);
    }

    const user = results[0];

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      db.query(
        "INSERT INTO bitacora (usuario, tipo_evento, ip) VALUES (?, ?, ?)",
        [username, "LOGIN_FAIL", req.ip],
      );

      return res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Acceso Denegado</title>
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                    min-height: 100vh;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin: 0;
                }
                .container {
                    background: white;
                    padding: 50px;
                    border-radius: 10px;
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                    text-align: center;
                    max-width: 500px;
                }
                h2 { color: #f5576c; margin-bottom: 15px; }
                p { color: #666; margin-bottom: 20px; }
                a {
                    display: inline-block;
                    padding: 10px 25px;
                    background: #f5576c;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    transition: all 0.3s ease;
                }
                a:hover { background: #d81e3e; }
            </style>
        </head>
        <body>
            <div class="container">
                <h2>Contraseña Incorrecta</h2>
                <p>La contraseña que ingresaste no es correcta</p>
                <a href="/login">Volver a intentar</a>
            </div>
        </body>
        </html>
      `);
    }

    req.session.user = user;

    db.query(
      "INSERT INTO bitacora (usuario, tipo_evento, ip) VALUES (?, ?, ?)",
      [username, "LOGIN_OK", req.ip],
    );

    if (user.rol === "admin") {
      res.redirect("/admin");
    } else {
      res.redirect("/user");
    }
  });
});

app.get('/logout', (req, res) => {

    if (req.session.user) {
        db.query(
            "INSERT INTO bitacora (usuario, tipo_evento, ip) VALUES (?, ?, ?)",
            [req.session.user.username, "LOGOUT", req.ip]
        );
    }

    req.session.destroy((err) => {
        if (err) {
            return res.send(`
              <!DOCTYPE html>
              <html>
              <head>
                  <meta charset="UTF-8">
                  <title>Error</title>
                  <style>
                      body {
                          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                          min-height: 100vh;
                          display: flex;
                          justify-content: center;
                          align-items: center;
                          margin: 0;
                      }
                      .container {
                          background: white;
                          padding: 50px;
                          border-radius: 10px;
                          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                          text-align: center;
                      }
                      h2 { color: #f5576c; }
                      a {
                          display: inline-block;
                          padding: 10px 25px;
                          background: #f5576c;
                          color: white;
                          text-decoration: none;
                          border-radius: 5px;
                      }
                  </style>
              </head>
              <body>
                  <div class="container">
                      <h2>Error al cerrar sesión</h2>
                      <a href="/">Volver</a>
                  </div>
              </body>
              </html>
            `);
        }

        res.send(`
          <!DOCTYPE html>
          <html>
          <head>
              <meta charset="UTF-8">
              <title>Sesión Cerrada</title>
              <style>
                  body {
                      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                      background: linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%);
                      min-height: 100vh;
                      display: flex;
                      justify-content: center;
                      align-items: center;
                      margin: 0;
                  }
                  .container {
                      background: white;
                      padding: 50px;
                      border-radius: 10px;
                      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                      text-align: center;
                  }
                  h2 { color: #4CAF50; margin-bottom: 15px; }
                  p { color: #666; margin-bottom: 20px; }
                  a {
                      display: inline-block;
                      padding: 10px 25px;
                      background: #4CAF50;
                      color: white;
                      text-decoration: none;
                      border-radius: 5px;
                      transition: all 0.3s ease;
                  }
                  a:hover { background: #45a049; }
              </style>
          </head>
          <body>
              <div class="container">
                  <h2>Sesión Cerrada Correctamente</h2>
                  <p>Tu sesión ha sido terminada</p>
                  <a href="/login">Ir a Iniciar Sesión</a>
              </div>
          </body>
          </html>
        `);
    });
});

app.get("/user", authMiddleware, (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Panel de Usuario</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
            }
            .container {
                background: white;
                padding: 50px;
                border-radius: 10px;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                text-align: center;
                max-width: 500px;
            }
            h1 {
                color: #333;
                margin-bottom: 10px;
            }
            .user-info {
                background: #f5f5f5;
                padding: 20px;
                border-radius: 5px;
                margin: 20px 0;
                text-align: left;
            }
            .user-info p {
                margin: 10px 0;
                color: #555;
            }
            .user-info strong {
                color: #667eea;
            }
            .btn {
                display: inline-block;
                padding: 12px 30px;
                margin-top: 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                text-decoration: none;
                border-radius: 5px;
                transition: all 0.3s ease;
                font-weight: 600;
                border: none;
                cursor: pointer;
                font-size: 14px;
            }
            .btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
            }
            .btn-logout {
                background: #f5576c;
                margin-left: 10px;
            }
            .btn-logout:hover {
                box-shadow: 0 5px 15px rgba(245, 87, 108, 0.4);
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>Bienvenido, ${req.session.user.username}</h1>
            <div class="user-info">
                <p><strong>Usuario:</strong> ${req.session.user.username}</p>
                <p><strong>Rol:</strong> Usuario Regular</p>
                <p><strong>Estado:</strong>Conectado</p>
            </div>
            <div>
                <a href="/session-info" class="btn">Ver Info de Sesión</a>
                <a href="/logout" class="btn btn-logout">Cerrar Sesión</a>
            </div>
        </div>
    </body>
    </html>
  `);
});

app.get('/admin', authMiddleware, (req, res) => {
    if (req.session.user.rol !== 'admin') {
        return res.send(`
          <!DOCTYPE html>
          <html>
          <head>
              <meta charset="UTF-8">
              <title>Acceso Denegado</title>
              <style>
                  body {
                      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                      min-height: 100vh;
                      display: flex;
                      justify-content: center;
                      align-items: center;
                      margin: 0;
                  }
                  .container {
                      background: white;
                      padding: 50px;
                      border-radius: 10px;
                      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                      text-align: center;
                      max-width: 500px;
                  }
                  h2 { color: #f5576c; margin-bottom: 15px; }
                  p { color: #666; margin-bottom: 20px; }
                  a {
                      display: inline-block;
                      padding: 10px 25px;
                      background: #f5576c;
                      color: white;
                      text-decoration: none;
                      border-radius: 5px;
                  }
              </style>
          </head>
          <body>
              <div class="container">
                  <h2>Acceso Denegado</h2>
                  <p>No tienes permisos para acceder al panel administrativo</p>
                  <a href="/user">Ir a Mi Panel</a>
              </div>
          </body>
          </html>
        `);
    }

    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Panel Administrativo</title>
          <style>
              * {
                  margin: 0;
                  padding: 0;
                  box-sizing: border-box;
              }
              body {
                  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                  min-height: 100vh;
                  display: flex;
                  justify-content: center;
                  align-items: center;
              }
              .container {
                  background: white;
                  padding: 50px;
                  border-radius: 10px;
                  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                  text-align: center;
                  max-width: 500px;
              }
              h1 {
                  color: #f5576c;
                  margin-bottom: 10px;
              }
              .admin-badge {
                  display: inline-block;
                  background: #f5576c;
                  color: white;
                  padding: 5px 15px;
                  border-radius: 20px;
                  font-size: 12px;
                  font-weight: 600;
                  margin-bottom: 20px;
              }
              .user-info {
                  background: #f5f5f5;
                  padding: 20px;
                  border-radius: 5px;
                  margin: 20px 0;
                  text-align: left;
              }
              .user-info p {
                  margin: 10px 0;
                  color: #555;
              }
              .user-info strong {
                  color: #f5576c;
              }
              .btn {
                  display: inline-block;
                  padding: 12px 30px;
                  margin-top: 20px;
                  margin-right: 10px;
                  background: #f5576c;
                  color: white;
                  text-decoration: none;
                  border-radius: 5px;
                  transition: all 0.3s ease;
                  font-weight: 600;
                  border: none;
                  cursor: pointer;
                  font-size: 14px;
              }
              .btn:hover {
                  transform: translateY(-2px);
                  box-shadow: 0 5px 15px rgba(245, 87, 108, 0.4);
              }
              .btn-logout {
                  background: #667eea;
              }
              .btn-logout:hover {
                  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
              }
          </style>
      </head>
      <body>
          <div class="container">
              <h1>Panel ADMIN</h1>
              <div class="admin-badge">ADMINISTRADOR</div>
              <div class="user-info">
                  <p><strong>Administrador:</strong> ${req.session.user.username}</p>
                  <p><strong>Rol:</strong> Administrador</p>
                  <p><strong>Estado:</strong>Conectado</p>
              </div>
              <p style="color: #666; margin: 20px 0;">Tienes acceso completo al sistema</p>
              <div>
                  <a href="/session-info" class="btn">Ver Info de Sesión</a>
                  <a href="/logout" class="btn btn-logout">Cerrar Sesión</a>
              </div>
          </div>
      </body>
      </html>
    `);
});

app.get("/session-info", (req, res) => {
  if (!req.session.user) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="UTF-8">
          <title>Acceso Denegado</title>
          <style>
              body {
                  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                  min-height: 100vh;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  margin: 0;
              }
              .container {
                  background: white;
                  padding: 50px;
                  border-radius: 10px;
                  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                  text-align: center;
              }
              h2 { color: #f5576c; }
              a {
                  display: inline-block;
                  padding: 10px 25px;
                  background: #f5576c;
                  color: white;
                  text-decoration: none;
                  border-radius: 5px;
                  margin-top: 20px;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <h2>Acceso Denegado</h2>
              <p>No hay sesión activa</p>
              <a href="/login">Iniciar Sesión</a>
          </div>
      </body>
      </html>
    `);
  }

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Información de Sesión</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                margin: 0;
            }
            .container {
                background: white;
                padding: 50px;
                border-radius: 10px;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                max-width: 500px;
                width: 100%;
            }
            h2 {
                color: #333;
                text-align: center;
                margin-bottom: 30px;
            }
            .info-card {
                background: #f5f5f5;
                padding: 20px;
                border-radius: 5px;
                margin-bottom: 15px;
                border-left: 4px solid #667eea;
            }
            .info-card label {
                display: block;
                color: #666;
                font-size: 12px;
                font-weight: 600;
                margin-bottom: 5px;
                text-transform: uppercase;
            }
            .info-card value {
                display: block;
                color: #333;
                font-size: 16px;
                font-weight: 500;
                word-break: break-all;
                font-family: 'Courier New', monospace;
            }
            .btn-container {
                text-align: center;
                margin-top: 30px;
            }
            a {
                display: inline-block;
                padding: 12px 30px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                text-decoration: none;
                border-radius: 5px;
                transition: all 0.3s ease;
                font-weight: 600;
                margin: 5px;
            }
            a:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h2>Información de Sesión</h2>
            <div class="info-card">
                <label>Usuario</label>
                <value>${req.session.user.username}</value>
            </div>
            <div class="info-card">
                <label>Rol</label>
                <value>${req.session.user.rol}</value>
            </div>
            <div class="info-card">
                <label>ID de Sesión</label>
                <value>${req.sessionID}</value>
            </div>
            <div class="btn-container">
                <a href="${req.session.user.rol === 'admin' ? '/admin' : '/user'}">Volver</a>
                <a href="/logout">Cerrar Sesión</a>
            </div>
        </div>
    </body>
    </html>
  `);
});

app.get("/session-leak-demo", (req, res) => {
  if (!req.session.user) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="UTF-8">
          <title>Acceso Denegado</title>
          <style>
              body {
                  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                  min-height: 100vh;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  margin: 0;
              }
              .container {
                  background: white;
                  padding: 50px;
                  border-radius: 10px;
                  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                  text-align: center;
              }
              h2 { color: #f5576c; }
              a {
                  display: inline-block;
                  padding: 10px 25px;
                  background: #f5576c;
                  color: white;
                  text-decoration: none;
                  border-radius: 5px;
                  margin-top: 20px;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <h2>Acceso Denegado</h2>
              <p>No hay sesión activa</p>
              <a href="/login">Iniciar Sesión</a>
          </div>
      </body>
      </html>
    `);
  }

  const sessionID = req.sessionID;

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Demostración de Riesgo de Sesión</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                margin: 0;
                padding: 20px;
            }
            .container {
                background: white;
                padding: 40px;
                border-radius: 10px;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                max-width: 600px;
                width: 100%;
            }
            h2 {
                color: #f5576c;
                text-align: center;
                margin-bottom: 20px;
            }
            .warning-box {
                background: #fff3cd;
                border-left: 4px solid #ffc107;
                padding: 20px;
                border-radius: 5px;
                margin-bottom: 20px;
            }
            .warning-box strong {
                color: #856404;
            }
            .session-id-box {
                background: #f5f5f5;
                padding: 20px;
                border-radius: 5px;
                border: 2px dashed #f5576c;
                margin: 20px 0;
                text-align: center;
            }
            .session-id-box label {
                display: block;
                color: #666;
                font-size: 12px;
                font-weight: 600;
                margin-bottom: 10px;
                text-transform: uppercase;
            }
            .session-id-box code {
                display: block;
                background: #333;
                color: #0f0;
                padding: 15px;
                border-radius: 5px;
                font-family: 'Courier New', monospace;
                word-break: break-all;
                font-size: 12px;
            }
            .info-list {
                background: #f5f5f5;
                padding: 20px;
                border-radius: 5px;
                margin: 20px 0;
            }
            .info-list li {
                margin: 10px 0;
                color: #555;
                line-height: 1.6;
            }
            .info-list strong {
                color: #f5576c;
            }
            .btn-container {
                text-align: center;
                margin-top: 30px;
            }
            a {
                display: inline-block;
                padding: 12px 30px;
                background: #f5576c;
                color: white;
                text-decoration: none;
                border-radius: 5px;
                transition: all 0.3s ease;
                font-weight: 600;
            }
            a:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(245, 87, 108, 0.4);
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h2>SIMULACIÓN: ROBO DE SESIÓN</h2>
            
            <div class="warning-box">
                <strong>ADVERTENCIA EDUCATIVA:</strong><br>
                Esta demostración muestra cómo un atacante podría exponer el ID de sesión de un usuario si no se implementan medidas de seguridad adecuadas.
            </div>

            <p style="color: #666; text-align: center;">Un atacante logró obtener el ID de sesión del usuario <strong>${req.session.user.username}</strong>:</p>

            <div class="session-id-box">
                <label>ID de Sesión Comprometido</label>
                <code>${sessionID}</code>
            </div>

            <div class="info-list">
                <strong style="color: #f5576c;">Riesgos potenciales:</strong>
                <ul style="margin-left: 20px;">
                    <li><strong>Suplantación de identidad:</strong> Un atacante podría usar este ID para acceder a la cuenta</li>
                    <li><strong>Robo de datos:</strong> Acceso a información privada del usuario</li>
                    <li><strong>Manipulación de sesión:</strong> Cambio de configuraciones o datos del usuario</li>
                </ul>
            </div>

            <div class="info-list" style="background: #e8f5e9;">
                <strong style="color: #4CAF50;">Medidas de protección implementadas:</strong>
                <ul style="margin-left: 20px;">
                    <li>Almacenamiento seguro de contraseñas con bcrypt</li>
                    <li>Sesiones basadas en servidor</li>
                    <li>Bitácora de auditoría de accesos</li>
                    <li>Validación de autenticación en rutas protegidas</li>
                </ul>
            </div>

            <div class="btn-container">
                <a href="${req.session.user.rol === 'admin' ? '/admin' : '/user'}">Volver</a>
            </div>
        </div>
    </body>
    </html>
  `);
});

app.use((req, res, next) => {
    if (req.session.user) {
        db.query(
            "INSERT INTO bitacora (usuario, tipo_evento, ip) VALUES (?, ?, ?)",
            [req.session.user.username, "ACCESS_ROUTE: " + req.path, req.ip]
        );
    }
    next();
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Servidor en puerto " + PORT);
});
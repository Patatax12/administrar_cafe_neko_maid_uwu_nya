Este es nuestro proyecto de Desarrollo Web, un sistema para administrar un cibercafé (el café neko maid uwu nya, obvio). La idea es que el staff pueda entrar con su cuenta, registrar a los clientes, ver qué computadores están libres u ocupados, iniciar y cerrar las sesiones de uso cobrando lo que corresponde, revisar el historial y, si eres admin, también manejar los computadores y las cuentas del resto del staff. En la Entrega 2 todo funcionaba con datos inventados dentro de los mismos archivos JS, así que para esta Entrega 3 lo que hicimos fue armar una API con Express y MongoDB y conectar todas las páginas a esa API, para que todo lo que se hace en la página quede guardado de verdad en la base de datos.

El backend está en la carpeta `server` y lo hicimos siguiendo el modelo Controller - Service - Repository que pedía la pauta: las rutas reciben la petición, el controller se la pasa al service, el service hace las validaciones y la lógica (por ejemplo, no dejar iniciar una sesión en un PC que ya está ocupado, o calcular el monto al finalizar), y el repository es el único que habla directamente con MongoDB usando Mongoose. Tenemos cuatro colecciones: clientes, computadores, sesiones y usuarios, y cada una tiene su CRUD. El login funciona con JWT, o sea, cuando entras la API te devuelve un token y el frontend lo manda en cada petición; si no tienes token o se te venció, no te deja hacer nada y te manda de vuelta al login. Las contraseñas se guardan encriptadas con bcrypt, así que ni mirando la base se pueden ver. El frontend sigue siendo HTML con Alpine.js, y toda la conexión con la API está en `js/api.js`, mientras que la dirección del servidor está en `js/config.js`, que es lo único que hay que cambiar para apuntar a local o a AWS. También le pusimos a todo el sitio el mismo estilo oscuro con colores neón que tenía el panel de admin, porque antes cada parte se veía distinta.

Si lo quieren correr en su compu necesitan tener Node.js y MongoDB instalados. Dentro de la carpeta `server` copian el `.env.example` como `.env` (ahí van el puerto, la conexión a Mongo, la clave para los tokens y el usuario y contraseña del admin inicial), instalan las dependencias, corren el seed para que la base parta con algunos clientes, computadores, sesiones y el admin, y después levantan el servidor:

cd server
cp .env.example .env
npm install
npm run seed
npm run dev



Con eso la API queda en "http://localhost:3000", y el frontend lo abrimos con Live Server desde "paginas/login.html" (con "API\_HOST = 'http://localhost:3000" en "js/config.js").

Para la entrega dejamos el backend corriendo en una instancia EC2 de AWS con Ubuntu, que tiene una IP elástica para que no cambie cada vez que se reinicia el lab, así que la API está en `http://35.170.17.163:3000`. En la máquina instalamos Node.js, Git y MongoDB, clonamos este repo, creamos el `.env`, corrimos el seed y dejamos la API andando con PM2, que la mantiene prendida aunque uno cierre la terminal y la vuelve a levantar sola si la instancia se reinicia. En el Security Group abrimos el puerto 3000 para que se pueda acceder desde el navegador, y en `js/config.js` el frontend apunta a esa IP. Los comandos principales fueron estos:



git clone https://github.com/Patatax12/administrar\_cafe\_neko\_maid\_uwu\_nya.git
cd administrar\_cafe\_neko\_maid\_uwu\_nya/server
cp .env.example .env
npm install
npm run seed
sudo npm install -g pm2
pm2 start src/server.js --name neko-api
pm2 save
pm2 startup


Ahora, los supuestos que tomamos. Las cuentas del sistema son solo para el staff del cibercafé, hay admins y encargados: los dos pueden usar todo lo del día a día (clientes, mapa, sesiones, historial), pero solo el admin entra al panel de administración, y si un encargado intenta entrar el sistema no lo deja. Los clientes del cyber no inician sesión, son solo registros que maneja el staff, y los identificamos únicamente por su nombre porque para asignarles un PC y cobrarles no hace falta nada más, por eso sacamos el campo de correo que había en la E2. Los computadores tienen solo dos estados, disponible u ocupado, y ese estado lo maneja el sistema solo: cuando se inicia una sesión el PC pasa a ocupado, y cuando se finaliza o se elimina la sesión vuelve a quedar disponible; los estados de reservado y fuera de servicio que salían en la E2 los dejamos fuera porque no había ninguna funcionalidad que los usara. El cobro de una sesión es el tiempo usado multiplicado por el precio por hora, más el costo de servicios si hubo alguno (impresiones, snacks, lo que sea), y el precio por hora se guarda en la sesión al momento de iniciarla, para que si el admin cambia el precio de un PC no se le cobre distinto a alguien que ya estaba usándolo. Al finalizar, el sistema sugiere los minutos que realmente pasaron, pero el encargado puede cambiarlos por si se cobra la hora completa o algo así. El "total recaudado hoy" del inicio suma lo que se cobró en las sesiones que terminaron ese día. Un admin no puede borrar su propia cuenta mientras la está usando, para no dejar el sistema sin nadie que lo administre. Y el inicio de sesión dura 8 horas y se borra al cerrar la pestaña, así que si pasa eso hay que volver a entrar.

Por último, las credenciales del admin no están en el repo porque es público; el usuario y la contraseña se definen en el `.env` y los entregamos aparte junto con el proyecto.

Hecho por: *Daniel Cornejo* (modelos, repositorios, MongoDB y seeder), *Ariel Olea* (servidor Express, services, controllers y rutas) y *Kenji Nakamura* (conexión del frontend con la API, despliegue en AWS y video).


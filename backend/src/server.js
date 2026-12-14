// Start the HTTP listener after configuration has been loaded by the container/runtime.
const app = require('./app');
const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`Bakery API listening on ${port}`));

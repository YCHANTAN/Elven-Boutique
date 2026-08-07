import app from './app';

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Server is running on port ${port} in ${process.env.NODE_ENV || 'development'} mode.`);
});

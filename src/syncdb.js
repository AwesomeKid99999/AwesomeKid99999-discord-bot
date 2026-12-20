require('dotenv').config();
const { modelsToSync } = require('./models');

Promise.all(modelsToSync.map(model => model.sync()))
	.then(() => {
		console.log('All models were synchronized successfully.');
	})
	.catch(error => {
		console.error('Failed to synchronize models:', error);
		process.exitCode = 1;
	});
const express = require('express');
const hostRouter = express.Router();

const hostController = require('../controllers/host-controller');

hostRouter.get('/register-home', hostController.getAddHome);
hostRouter.post('/register-home', hostController.postAddHome);
hostRouter.get('/home-added', hostController.getHomeAdded);
hostRouter.get('/edit-home/:_id', hostController.getEditHome);
hostRouter.post('/edit-home', hostController.postEditHome);
hostRouter.get('/home-updated', hostController.getHomeRegistered);
hostRouter.get('/home-list', hostController.getHomeList);
hostRouter.get('/delete-home/:_id', hostController.getDeleteHome);

exports.hostRouter = hostRouter;
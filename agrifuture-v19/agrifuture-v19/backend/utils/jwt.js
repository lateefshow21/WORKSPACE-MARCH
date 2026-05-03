'use strict';
const jwt = require('jsonwebtoken');

const ACCESS_SECRET  = process.env.JWT_SECRET         || 'agrifuture_v19_diamond_access_secret_change_in_prod';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET  || 'agrifuture_v19_diamond_refresh_secret_change_in_prod';

exports.signToken = (id, role) =>
  jwt.sign({ id, role }, ACCESS_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '24h' });

exports.signRefreshToken = (id) =>
  jwt.sign({ id }, REFRESH_SECRET, { expiresIn: '30d' });

exports.verifyToken = (token) =>
  jwt.verify(token, ACCESS_SECRET);

exports.verifyRefreshToken = (token) =>
  jwt.verify(token, REFRESH_SECRET);

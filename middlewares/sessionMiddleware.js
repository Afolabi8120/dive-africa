import { v4 as uuidv4 } from 'uuid';

export const sessionMiddleware = (req, res, next) => {
    
  const sessionId = req.headers['session-id'] || uuidv4();
  req.sessionId = sessionId;

  res.setHeader('X-Session-ID', sessionId);
  
  next();
};
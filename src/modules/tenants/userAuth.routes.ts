import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../db/client';
import { authenticateToken, AuthRequest } from '../../middleware/auth';

const router = Router();
const JWT_SECRET = process.env['JWT_SECRET'] || 'changeme';

// POST /api/user/signup
router.post('/signup', async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, name, tenantId } = req.body;
    if (!email || !password || !tenantId) {
      return res.status(400).json({ message: 'Email, password, and tenantId are required' });
    }
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, tenantId: String(tenantId) },
    });
    // Fetch tenant to get apiKey
    const tenant = await prisma.tenant.findUnique({ where: { id: String(user.tenantId) } });
    const apiKey = tenant?.apiKey || null;
    const token = jwt.sign({ id: user.id, tenantId: user.tenantId }, JWT_SECRET, { expiresIn: '7d' });
    return res.status(201).json({
      message: 'User created',
      token,
      tenantId: user.tenantId,
      apiKey,
      name: user.name,
      user: { id: user.id, email: user.email, name: user.name, tenantId: user.tenantId }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/user/login
router.post('/login', async (req: AuthRequest, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    // Fetch tenant to get apiKey
    const tenant = await prisma.tenant.findUnique({ where: { id: String(user.tenantId) } });
    const apiKey = tenant?.apiKey || null;
    const token = jwt.sign({ id: user.id, tenantId: user.tenantId }, JWT_SECRET, { expiresIn: '7d' });
  return res.json({ token, tenantId: user.tenantId, apiKey, name: user.name });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/tenant', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const tenant = await prisma.tenant.findUnique({
      where: { id: String(req.user.tenantId) },
    });
    if (!tenant) return res.status(404).json({ message: 'Tenant not found' });
    // Issue new token
    const token = jwt.sign({ id: req.user.id, tenantId: req.user.tenantId }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, tenantId: tenant.id, apiKey: tenant.apiKey });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;

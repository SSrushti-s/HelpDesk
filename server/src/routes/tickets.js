
import { Router } from 'express';
import {
  Ticket,
  Comment,
  STATUSES,
  PRIORITIES,
  CATEGORIES
} from '../models.js';
import { auth, fail } from '../middleware.js';

const router = Router();

router.use(auth);

const NEXT = {
  'Open': ['In Progress'],
  'In Progress': ['Open', 'Resolved'],
  'Resolved': ['In Progress']
};

const isAgent = (req) => req.user.role === 'agent';

async function findAllowed(req) {
  const ticket = await Ticket.findById(req.params.id);

  if (
    !ticket ||
    (!isAgent(req) && !ticket.createdBy.equals(req.user._id))
  ) {
    throw fail(404, 'Ticket not found');
  }

  return ticket;
}

const withNames = (ticket) =>
  ticket.populate('createdBy assignedTo', 'name');


router.get('/', async (req, res) => {
  const filter = isAgent(req)
    ? {}
    : { createdBy: req.user._id };

  const allowed = {
    status: STATUSES,
    priority: PRIORITIES,
    category: CATEGORIES
  };

  for (const [key, values] of Object.entries(allowed)) {
    if (values.includes(req.query[key])) {
      filter[key] = req.query[key];
    }
  }

  if (req.query.q) {
    const safe = String(req.query.q).replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );

    filter.title = { $regex: safe, $options: 'i' };
  }

  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = 10;

  const [items, total, grouped] = await Promise.all([
    Ticket.find(filter)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('createdBy assignedTo', 'name'),

    Ticket.countDocuments(filter),

    Ticket.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          n: { $sum: 1 }
        }
      }
    ])
  ]);

  const counts = Object.fromEntries(
    grouped.map((g) => [g._id, g.n])
  );

  res.json({
    items,
    total,
    counts,
    page,
    pages: Math.max(Math.ceil(total / limit), 1)
  });
});


router.post('/', async (req, res) => {
  const { title, description, category, priority } = req.body ?? {};

  const ticket = await Ticket.create({
    title,
    description,
    category,
    priority,
    createdBy: req.user._id
  });

  res.status(201).json(ticket);
});

router.get('/:id', async (req, res) => {
  const ticket = await findAllowed(req);

  const comments = await Comment.find({
    ticket: ticket._id
  })
    .sort('createdAt')
    .populate('author', 'name');

  res.json({
    ticket: await withNames(ticket),
    comments
  });
});

router.patch('/:id/status', async (req, res) => {
  if (!isAgent(req)) {
    throw fail(403, 'Only agents can change status');
  }

  const ticket = await findAllowed(req);
  const status = req.body?.status;

  if (!NEXT[ticket.status].includes(status)) {
    throw fail(
      400,
      `Cannot move from ${ticket.status} to ${status}`
    );
  }

  ticket.status = status;
  ticket.assignedTo ??= req.user._id;

  await ticket.save();

  res.json(await withNames(ticket));
});

router.patch('/:id/assign', async (req, res) => {
  if (!isAgent(req)) {
    throw fail(403, 'Only agents can assign tickets');
  }

  const ticket = await findAllowed(req);

  ticket.assignedTo = req.user._id;

  await ticket.save();

  res.json(await withNames(ticket));
});

router.post('/:id/comments', async (req, res) => {
  const ticket = await findAllowed(req);

  const comment = await Comment.create({
    ticket: ticket._id,
    author: req.user._id,
    body: req.body?.body
  });

  res.status(201).json(comment);
});

export default router;

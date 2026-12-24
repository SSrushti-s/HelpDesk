
import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const ref = {
  type: Schema.Types.ObjectId,
  ref: 'User'
};

export const CATEGORIES = [
  'Hardware',
  'Software',
  'Network',
  'Access',
  'Other'
];

export const PRIORITIES = ['Low', 'Medium', 'High'];

export const STATUSES = [
  'Open',
  'In Progress',
  'Resolved'
];

export const User = model('User', new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 60
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email']
  },
  password: {
    type: String,
    required: true,
    select: false
  },
  role: {
    type: String,
    enum: ['requester', 'agent'],
    default: 'requester'
  }
}));

export const Ticket = model('Ticket', new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },
  category: {
    type: String,
    enum: CATEGORIES,
    required: true
  },
  priority: {
    type: String,
    enum: PRIORITIES,
    default: 'Medium'
  },
  status: {
    type: String,
    enum: STATUSES,
    default: 'Open'
  },
  createdBy: {
    ...ref,
    required: true,
    index: true
  },
  assignedTo: {
    ...ref,
    default: null
  }
}, { timestamps: true }));

export const Comment = model('Comment', new Schema({
  ticket: {
    type: Schema.Types.ObjectId,
    ref: 'Ticket',
    required: true,
    index: true
  },
  author: {
    ...ref,
    required: true
  },
  body: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  }
}, { timestamps: true }));

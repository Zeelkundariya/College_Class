import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Subject from './models/Subject.js';
import Video from './models/Video.js';
import { connectDB } from './config/db.js';

dotenv.config(); // Load from backend root

connectDB();

const importData = async () => {
  try {
    await Subject.deleteMany();
    await Video.deleteMany();

    const createdSubjects = await Subject.insertMany([
      {
        name: 'Python for Beginners',
        description: 'Learn Python from scratch.',
        thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=400&q=80',
      },
      {
        name: 'JavaScript Essentials',
        description: 'Master the fundamentals of JS.',
        thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=400&q=80',
      }
    ]);

    const pythonId = createdSubjects[0]._id;
    const jsId = createdSubjects[1]._id;

    await Video.insertMany([
      {
        subjectId: pythonId,
        title: 'Python Variables and Data Types',
        description: 'Learn how to declare variables and understand basic data types in Python.',
        youtubeVideoId: 'kqtD5dpn9C8',
        thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=400&q=80',
        duration: 900,
        order: 1
      },
      {
        subjectId: pythonId,
        title: 'Python If-Else Statements',
        description: 'Learn conditional logic.',
        youtubeVideoId: 'Zp5MuPOtsME',
        thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=400&q=80',
        duration: 1200,
        order: 2
      },
      {
        subjectId: jsId,
        title: 'JavaScript Introduction',
        description: 'Getting started with JS.',
        youtubeVideoId: 'W6NZfCO5SIk',
        thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=400&q=80',
        duration: 800,
        order: 1
      }
    ]);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

importData();

import { Request, Response } from 'express';
import { Hotel } from '../models/Hotel.js';

export const getHotels = async (req: Request, res: Response): Promise<void> => {
  try {
    const { city, search } = req.query;
    const query: any = {};
    
    if (city) {
      query.city = new RegExp(city as string, 'i');
    }
    
    if (search) {
      query.$or = [
        { name: new RegExp(search as string, 'i') },
        { city: new RegExp(search as string, 'i') },
        { description: new RegExp(search as string, 'i') }
      ];
    }

    const hotels = await Hotel.find(query);
    res.json(hotels);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching hotels', error: error.message });
  }
};

export const getHotelById = async (req: Request, res: Response): Promise<void> => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) {
      res.status(404).json({ message: 'Hotel not found' });
      return;
    }
    res.json(hotel);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching hotel details', error: error.message });
  }
};

export const createHotel = async (req: Request, res: Response): Promise<void> => {
  try {
    const hotel = await Hotel.create(req.body);
    res.status(201).json(hotel);
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating hotel', error: error.message });
  }
};

-- Supabase Schema for Music App
-- Run this in the Supabase SQL Editor

-- 1. Create the songs table with UNIQUE constraint on audio_url
CREATE TABLE IF NOT EXISTS public.songs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    album TEXT,
    cover_url TEXT NOT NULL,
    audio_url TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Cleanup queries for existing databases (removes duplicates keeping the first inserted)
DELETE FROM public.songs a USING public.songs b
WHERE a.created_at > b.created_at AND a.audio_url = b.audio_url;

-- 3. Ensure the unique constraint is applied if the table already existed without it
ALTER TABLE public.songs DROP CONSTRAINT IF EXISTS unique_audio_url;
ALTER TABLE public.songs DROP CONSTRAINT IF EXISTS songs_audio_url_key;
ALTER TABLE public.songs ADD CONSTRAINT unique_audio_url UNIQUE (audio_url);

-- 4. Disable Row Level Security (RLS) for testing
ALTER TABLE public.songs DISABLE ROW LEVEL SECURITY;

-- 5. Insert default songs with conflict resolution
INSERT INTO public.songs (title, artist, album, cover_url, audio_url)
VALUES 
('Sithira Puthiri', 'MassTamilan', 'Single', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500', 'https://res.cloudinary.com/kgar5hgy/video/upload/v1787645371/Sithira-Puthiri-MassTamilan.dev.mp3'),
('Aasa Kooda', 'Sai Abhyankkar', 'Single', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500', 'https://res.cloudinary.com/kgar5hgy/video/upload/v1787645391/Aasa_Kooda.mp3'),
('Pavazha Malli', 'Unknown Artist', 'Single', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500', 'https://res.cloudinary.com/kgar5hgy/video/upload/v1787645355/Pavazha_Malli.mp3')
ON CONFLICT (audio_url) DO NOTHING;

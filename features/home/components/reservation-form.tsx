'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
const loadCalendar = () => import('@/components/ui/calendar').then((module) => module.Calendar);
const Calendar = dynamic(loadCalendar, {
    loading: () => (
        <div className="h-72 w-56" role="status">
            Loading calendar…
        </div>
    ),
});
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' });
const timeOptions = Array.from({ length: 24 }, (_, i) => {
    const hour = i % 12 || 12;
    const ampm = i < 12 ? 'AM' : 'PM';
    return `${hour}:00 ${ampm}`;
});

export default function ReservationForm() {
    const [date, setDate] = React.useState<Date>();
    const [notice, setNotice] = React.useState('');
    function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();
        setNotice(
            'Online reservations are unavailable. Please call +973 33220068 to book your table.',
        );
    }
    return (
        <form onSubmit={handleSubmit} className="space-y-2">
            <p className="text-sm text-gray-600">
                Reservations are confirmed by phone only.{' '}
                <a className="underline" href="tel:+97333220068">
                    Call +973 33220068
                </a>
            </p>
            <div className="space-y-2">
                <Label htmlFor="persons">Number of Persons</Label>
                <Input
                    type="number"
                    id="persons"
                    name="persons"

                    placeholder="Enter number of persons"
                    min="1"
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                    type="tel"
                    id="phone"

                    autoComplete="tel"

                    placeholder="Enter your phone number"
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Popover>
                    <PopoverTrigger
                        render={
                            <Button
                                type="button"
                                id="date"
                                onPointerEnter={loadCalendar}
                                onFocus={loadCalendar}
                                variant="outline"
                                className={`w-full justify-start text-left font-normal ${
                                    date ? '' : 'text-neutral-500'
                                }`}
                            />
                        }
                    >
                        <CalendarIcon data-icon="inline-start" />
                        {date ? dateFormat.format(date) : <span>Pick a date</span>}
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={date} onSelect={setDate} autoFocus />
                    </PopoverContent>
                </Popover>
            </div>
            <div className="space-y-2 pb-4">
                <Label htmlFor="time">Time</Label>
                <Select name="time">
                    <SelectTrigger id="time" className="w-full">
                        <SelectValue placeholder="Select a time" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {timeOptions.map((time) => (
                                <SelectItem key={time} value={time}>
                                    {time}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>
            <Button type="submit" className="w-full rounded-md">
                How to reserve
            </Button>
            <p role="status">{notice}</p>
        </form>
    );
}

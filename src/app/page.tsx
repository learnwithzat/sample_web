/** @format */

'use client';

import { useEffect, useState } from 'react';

interface Student {
	id: number;
	name: string;
	mark: number;
}

export default function Page() {
	const [students, setStudents] = useState<Student[]>([]);
	const [name, setName] = useState('');
	const [mark, setMark] = useState<number | ''>('');
	const [error, setError] = useState<string | null>(null);

	const API = 'http://localhost:5000/students';

	const load = async () => {
		try {
			const res = await fetch(API);
			if (!res.ok) throw new Error('Failed to fetch');
			const data = await res.json();
			setStudents(data);
			setError(null);
		} catch (err) {
			setError('API server is unreachable. Is it running on port 5000?');
		}
	};

	useEffect(() => {
		load();
	}, []);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			await fetch(API, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, mark }),
			});
			setError(null);
		} catch (err) {
			setError('Failed to save student.');
		}

		setName('');
		setMark('');
		load();
	};

	return (
		<div className='min-h-screen bg-gray-100 flex items-center justify-center p-6'>
			<div className='w-full max-w-xl bg-white rounded-2xl shadow-lg p-6'>
				<h2 className='text-2xl font-bold mb-4'>Student Manager</h2>

				{error && (
					<div className='mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm'>
						{error}
					</div>
				)}

				<form
					onSubmit={handleSubmit}
					className='flex gap-2 mb-6'>
					<input
						value={name}
						onChange={(e) => setName(e.target.value)}
						placeholder='Name'
						className='flex-1 px-3 py-2 border rounded-lg'
					/>
					<input
						type='number'
						value={mark}
						onChange={(e) =>
							setMark(e.target.value === '' ? '' : Number(e.target.value))
						}
						min={0}
						max={100}
						required
						placeholder='Mark'
						className='w-24 px-3 py-2 border rounded-lg'
					/>
					<button className='bg-blue-500 text-white px-4 py-2 rounded-lg'>
						Add
					</button>
				</form>

				<table className='w-full'>
					<thead>
						<tr>
							<th className='text-left p-2'>Name</th>
							<th className='text-left p-2'>Mark</th>
						</tr>
					</thead>
					<tbody>
						{students.map((s) => (
							<tr key={s.id}>
								<td className='p-2'>{s.name}</td>
								<td className='p-2'>{s.mark}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}

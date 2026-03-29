/** @format */

'use client';

import { useEffect, useState, useRef } from 'react';

interface Student {
	id: number;
	name: string;
	mark: number;
}

const getGrade = (mark: number) => {
	if (mark >= 90) return { label: 'A+', color: '#00c896', bg: '#00c89615' };
	if (mark >= 80) return { label: 'A', color: '#3b82f6', bg: '#3b82f615' };
	if (mark >= 70) return { label: 'B', color: '#8b5cf6', bg: '#8b5cf615' };
	if (mark >= 60) return { label: 'C', color: '#f59e0b', bg: '#f59e0b15' };
	if (mark >= 50) return { label: 'D', color: '#f97316', bg: '#f9731615' };
	return { label: 'F', color: '#ef4444', bg: '#ef444415' };
};

const MarkBar = ({ mark }: { mark: number }) => {
	const pct = Math.min(100, Math.max(0, mark));
	const grade = getGrade(mark);
	return (
		<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
			<div
				style={{
					flex: 1,
					height: '6px',
					background: '#f1f5f9',
					borderRadius: '99px',
					overflow: 'hidden',
				}}>
				<div
					style={{
						width: `${pct}%`,
						height: '100%',
						background: grade.color,
						borderRadius: '99px',
						transition: 'width 0.6s cubic-bezier(0.34,1.56,0.64,1)',
					}}
				/>
			</div>
			<span
				style={{
					fontVariantNumeric: 'tabular-nums',
					minWidth: '34px',
					textAlign: 'right',
					fontSize: '13px',
					color: '#64748b',
					fontWeight: 500,
				}}>
				{mark}
			</span>
		</div>
	);
};

export default function Page() {
	const [students, setStudents] = useState<Student[]>([]);
	const [name, setName] = useState('');
	const [mark, setMark] = useState<number | ''>('');
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const [adding, setAdding] = useState(false);
	const [newIds, setNewIds] = useState<Set<number>>(new Set());
	const nameRef = useRef<HTMLInputElement>(null);

	const API = `${process.env.NEXT_PUBLIC_API_URL || 'https://sample-api-9nzo.onrender.com'}/students`;

	const load = async () => {
		setLoading(true);
		try {
			const res = await fetch(API);
			if (!res.ok) throw new Error();
			const data = await res.json();
			setStudents(data);
			setError(null);
		} catch {
			setError('Cannot reach API on port 5000. Is the server running?');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		load();
	}, []);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!name.trim() || mark === '') return;
		setAdding(true);
		try {
			const res = await fetch(API, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name: name.trim(), mark }),
			});
			setError(null);
			if (res.ok) {
				const created = await res.json().catch(() => null);
				if (created?.id) setNewIds((prev) => new Set(prev).add(created.id));
			}
		} catch {
			setError('Failed to save student.');
		} finally {
			setAdding(false);
		}
		setName('');
		setMark('');
		nameRef.current?.focus();
		load();
	};

	const avg =
		students.length ?
			Math.round(students.reduce((s, st) => s + st.mark, 0) / students.length)
		:	null;

	const topStudent =
		students.length ?
			students.reduce((best, s) => (s.mark > best.mark ? s : best))
		:	null;

	return (
		<>
			<style>{`
				@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

				*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

				body {
					font-family: 'Sora', sans-serif;
					background: #f8fafc;
					min-height: 100vh;
				}

				.page {
					min-height: 100vh;
					background: #f0f4f8;
					display: flex;
					align-items: flex-start;
					justify-content: center;
					padding: 48px 24px;
					background-image:
						radial-gradient(circle at 20% 20%, #e0f2fe55 0%, transparent 50%),
						radial-gradient(circle at 80% 80%, #ede9fe55 0%, transparent 50%);
				}

				.card {
					width: 100%;
					max-width: 660px;
					background: #ffffff;
					border-radius: 20px;
					box-shadow: 0 1px 3px #0000000a, 0 8px 32px #0000000d, 0 0 0 1px #e2e8f0;
					overflow: hidden;
					animation: slideUp 0.4s cubic-bezier(0.16,1,0.3,1) both;
				}

				@keyframes slideUp {
					from { opacity: 0; transform: translateY(24px); }
					to { opacity: 1; transform: translateY(0); }
				}

				.header {
					padding: 28px 32px 24px;
					border-bottom: 1px solid #f1f5f9;
					display: flex;
					align-items: flex-start;
					justify-content: space-between;
				}

				.header-title {
					font-size: 22px;
					font-weight: 700;
					color: #0f172a;
					letter-spacing: -0.4px;
				}

				.header-sub {
					font-size: 13px;
					color: #94a3b8;
					margin-top: 2px;
					font-weight: 400;
				}

				.stats {
					display: flex;
					gap: 20px;
					align-items: center;
				}

				.stat {
					text-align: right;
				}

				.stat-val {
					font-family: 'JetBrains Mono', monospace;
					font-size: 18px;
					font-weight: 500;
					color: #0f172a;
				}

				.stat-label {
					font-size: 11px;
					color: #94a3b8;
					text-transform: uppercase;
					letter-spacing: 0.5px;
				}

				.stat-divider {
					width: 1px;
					height: 32px;
					background: #e2e8f0;
				}

				.form-area {
					padding: 20px 32px;
					background: #f8fafc;
					border-bottom: 1px solid #f1f5f9;
				}

				.form-row {
					display: flex;
					gap: 10px;
					align-items: stretch;
				}

				.input {
					font-family: 'Sora', sans-serif;
					font-size: 14px;
					padding: 10px 14px;
					border: 1.5px solid #e2e8f0;
					border-radius: 10px;
					background: #fff;
					color: #0f172a;
					outline: none;
					transition: border-color 0.15s, box-shadow 0.15s;
				}

				.input:focus {
					border-color: #6366f1;
					box-shadow: 0 0 0 3px #6366f115;
				}

				.input::placeholder { color: #cbd5e1; }

				.input-name { flex: 1; }
				.input-mark { width: 90px; }

				.btn-add {
					font-family: 'Sora', sans-serif;
					font-size: 13px;
					font-weight: 600;
					padding: 10px 18px;
					background: #6366f1;
					color: #fff;
					border: none;
					border-radius: 10px;
					cursor: pointer;
					transition: background 0.15s, transform 0.1s, opacity 0.15s;
					display: flex;
					align-items: center;
					gap: 6px;
					white-space: nowrap;
				}

				.btn-add:hover { background: #4f46e5; }
				.btn-add:active { transform: scale(0.97); }
				.btn-add:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

				.error-banner {
					margin: 16px 32px 0;
					padding: 10px 14px;
					background: #fff1f2;
					border: 1px solid #fecdd3;
					border-radius: 10px;
					font-size: 13px;
					color: #e11d48;
					display: flex;
					gap: 8px;
					align-items: center;
					animation: fadeIn 0.2s ease;
				}

				@keyframes fadeIn {
					from { opacity: 0; transform: translateY(-4px); }
					to { opacity: 1; transform: translateY(0); }
				}

				.table-area {
					padding: 8px 0 24px;
				}

				.table-header {
					display: grid;
					grid-template-columns: 40px 1fr 80px 160px;
					gap: 12px;
					padding: 8px 32px;
					margin-bottom: 4px;
				}

				.th {
					font-size: 11px;
					font-weight: 600;
					color: #94a3b8;
					text-transform: uppercase;
					letter-spacing: 0.5px;
				}

				.row {
					display: grid;
					grid-template-columns: 40px 1fr 80px 160px;
					gap: 12px;
					padding: 11px 32px;
					align-items: center;
					border-radius: 0;
					transition: background 0.12s;
					animation: rowIn 0.35s cubic-bezier(0.16,1,0.3,1) both;
				}

				.row.new-row {
					animation: newRow 0.5s cubic-bezier(0.16,1,0.3,1) both;
				}

				@keyframes rowIn {
					from { opacity: 0; transform: translateX(-8px); }
					to { opacity: 1; transform: translateX(0); }
				}

				@keyframes newRow {
					from { opacity: 0; transform: translateX(-8px); background: #eef2ff; }
					to { opacity: 1; transform: translateX(0); background: transparent; }
				}

				.row:hover { background: #f8fafc; }

				.row-num {
					font-family: 'JetBrains Mono', monospace;
					font-size: 12px;
					color: #cbd5e1;
					font-weight: 400;
				}

				.row-name {
					font-size: 14px;
					font-weight: 500;
					color: #1e293b;
				}

				.grade-badge {
					display: inline-flex;
					align-items: center;
					justify-content: center;
					width: 36px;
					height: 22px;
					border-radius: 6px;
					font-size: 11px;
					font-weight: 700;
					font-family: 'JetBrains Mono', monospace;
					letter-spacing: 0.5px;
				}

				.empty {
					padding: 40px 32px;
					text-align: center;
					color: #94a3b8;
					font-size: 14px;
				}

				.empty-icon {
					font-size: 32px;
					margin-bottom: 8px;
					display: block;
					opacity: 0.5;
				}

				.loading-rows {
					padding: 24px 32px;
					display: flex;
					flex-direction: column;
					gap: 12px;
				}

				.skeleton {
					height: 18px;
					background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
					background-size: 200% 100%;
					border-radius: 6px;
					animation: shimmer 1.2s infinite;
				}

				@keyframes shimmer {
					from { background-position: 200% 0; }
					to { background-position: -200% 0; }
				}

				.footer {
					padding: 16px 32px;
					border-top: 1px solid #f1f5f9;
					display: flex;
					align-items: center;
					justify-content: space-between;
				}

				.footer-count {
					font-size: 12px;
					color: #94a3b8;
				}

				.footer-top {
					font-size: 12px;
					color: #64748b;
					display: flex;
					align-items: center;
					gap: 6px;
				}

				.dot { width: 6px; height: 6px; border-radius: 50%; background: #00c896; display: inline-block; }
			`}</style>

			<div className='page'>
				<div className='card'>
					{/* Header */}
					<div className='header'>
						<div>
							<div className='header-title'>Student Manager</div>
							<div className='header-sub'>Track grades & performance</div>
						</div>
						{students.length > 0 && (
							<div className='stats'>
								{avg !== null && (
									<div className='stat'>
										<div className='stat-val'>{avg}</div>
										<div className='stat-label'>Avg</div>
									</div>
								)}
								<div className='stat-divider' />
								<div className='stat'>
									<div className='stat-val'>{students.length}</div>
									<div className='stat-label'>Total</div>
								</div>
							</div>
						)}
					</div>

					{/* Error */}
					{error && (
						<div className='error-banner'>
							<span>⚠</span> {error}
						</div>
					)}

					{/* Form */}
					<div className='form-area'>
						<form
							onSubmit={handleSubmit}
							className='form-row'>
							<input
								ref={nameRef}
								className='input input-name'
								value={name}
								onChange={(e) => setName(e.target.value)}
								placeholder='Student name'
								required
							/>
							<input
								type='number'
								className='input input-mark'
								value={mark}
								onChange={(e) =>
									setMark(e.target.value === '' ? '' : Number(e.target.value))
								}
								min={0}
								max={100}
								required
								placeholder='0–100'
							/>
							<button
								className='btn-add'
								disabled={adding || !name.trim() || mark === ''}>
								{adding ? '…' : '+ Add'}
							</button>
						</form>
					</div>

					{/* Table */}
					<div className='table-area'>
						{loading ?
							<div className='loading-rows'>
								{[80, 60, 90].map((w, i) => (
									<div
										key={i}
										className='skeleton'
										style={{ width: `${w}%` }}
									/>
								))}
							</div>
						: students.length === 0 ?
							<div className='empty'>
								<span className='empty-icon'>📋</span>
								No students yet — add the first one above.
							</div>
						:	<>
								<div className='table-header'>
									<span className='th'>#</span>
									<span className='th'>Name</span>
									<span className='th'>Grade</span>
									<span className='th'>Score</span>
								</div>
								{students.map((s, i) => {
									const grade = getGrade(s.mark);
									return (
										<div
											key={s.id}
											className={`row${newIds.has(s.id) ? ' new-row' : ''}`}
											style={{ animationDelay: `${i * 40}ms` }}>
											<span className='row-num'>{i + 1}</span>
											<span className='row-name'>{s.name}</span>
											<span
												className='grade-badge'
												style={{ color: grade.color, background: grade.bg }}>
												{grade.label}
											</span>
											<MarkBar mark={s.mark} />
										</div>
									);
								})}
							</>
						}
					</div>

					{/* Footer */}
					{topStudent && (
						<div className='footer'>
							<span className='footer-count'>
								{students.length} student{students.length !== 1 ? 's' : ''}{' '}
								enrolled
							</span>
							<span className='footer-top'>
								<span className='dot' />
								Top: <strong>{topStudent.name}</strong> — {topStudent.mark}
							</span>
						</div>
					)}
				</div>
			</div>
		</>
	);
}

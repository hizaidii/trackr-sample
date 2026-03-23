import { useMemo, useState, type FormEvent } from 'react';
import { usePortfolio, type NewAssetInput } from '@/context/PortfolioContext';
import { formatCurrency, formatPct } from '@/lib/aggregates';
import type { Asset, AssetType } from '@/types';
import './Assets.css';

function IconPencil() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

function assetToForm(a: Asset): NewAssetInput {
  return {
    symbol: a.symbol,
    name: a.name,
    type: a.type,
    sector: a.sector,
    region: a.region,
    marketValue: a.marketValue,
    dayChangePct: a.dayChangePct,
    totalReturnPct: a.totalReturnPct,
  };
}

const emptyForm: NewAssetInput = {
  symbol: '',
  name: '',
  type: 'ETF',
  sector: '',
  region: '',
  marketValue: 0,
  dayChangePct: 0,
  totalReturnPct: 0,
};

export function Assets() {
  const { assets, addAsset, updateAsset, removeAsset } = usePortfolio();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<NewAssetInput>(emptyForm);

  const sorted = useMemo(
    () => [...assets].sort((a, b) => b.marketValue - a.marketValue),
    [assets]
  );

  function closeModal() {
    setOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(a: Asset) {
    setEditingId(a.id);
    setForm(assetToForm(a));
    setOpen(true);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.symbol.trim() || !form.name.trim() || form.marketValue <= 0) {
      return;
    }
    if (editingId) {
      updateAsset(editingId, form);
    } else {
      addAsset(form);
    }
    closeModal();
  }

  function update<K extends keyof NewAssetInput>(key: K, value: NewAssetInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  return (
    <div className="assets-page">
      <div className="assets-page__head">
        <div>
          <h1 className="assets-page__title">Assets</h1>
          <p className="assets-page__sub">
            Holdings, day move, and total return — add positions to see the
            dashboard update.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openAdd}>
          Add asset
        </button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Name</th>
              <th>Type</th>
              <th>Sector</th>
              <th>Region</th>
              <th className="num">Value</th>
              <th className="num">Day</th>
              <th className="num">Return</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={9} className="data-table__empty">
                  No assets yet. Add your first holding.
                </td>
              </tr>
            ) : (
              sorted.map((a) => (
                <tr key={a.id}>
                  <td className="data-table__symbol">{a.symbol}</td>
                  <td>{a.name}</td>
                  <td>
                    <span
                      className={
                        a.type === 'ETF'
                          ? 'pill pill--blue'
                          : 'pill pill--neutral'
                      }
                    >
                      {a.type}
                    </span>
                  </td>
                  <td className="muted">{a.sector}</td>
                  <td className="muted">{a.region}</td>
                  <td className="num">{formatCurrency(a.marketValue)}</td>
                  <td
                    className={
                      a.dayChangePct > 0
                        ? 'num num--up'
                        : a.dayChangePct < 0
                          ? 'num num--down'
                          : 'num'
                    }
                  >
                    {formatPct(a.dayChangePct)}
                  </td>
                  <td
                    className={
                      a.totalReturnPct > 0
                        ? 'num num--up'
                        : a.totalReturnPct < 0
                          ? 'num num--down'
                          : 'num'
                    }
                  >
                    {formatPct(a.totalReturnPct)}
                  </td>
                  <td className="data-table__actions">
                    <div className="data-table__action-group">
                      <button
                        type="button"
                        className="icon-btn icon-btn--edit"
                        onClick={() => openEdit(a)}
                        aria-label={`Edit ${a.symbol}`}
                      >
                        <IconPencil />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--delete"
                        onClick={() => removeAsset(a.id)}
                        aria-label={`Delete ${a.symbol}`}
                      >
                        <IconTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={closeModal}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="asset-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal__head">
              <h2 id="asset-modal-title" className="modal__title">
                {editingId ? 'Edit asset' : 'Add asset'}
              </h2>
              <button
                type="button"
                className="modal__close"
                onClick={closeModal}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <form className="modal__form" onSubmit={submit}>
              <label className="field">
                <span className="field__label">Symbol</span>
                <input
                  className="field__input"
                  value={form.symbol}
                  onChange={(e) => update('symbol', e.target.value)}
                  placeholder="e.g. VTI"
                  required
                  maxLength={12}
                />
              </label>
              <label className="field">
                <span className="field__label">Name</span>
                <input
                  className="field__input"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder="Fund or company name"
                  required
                />
              </label>
              <label className="field">
                <span className="field__label">Type</span>
                <select
                  className="field__input"
                  value={form.type}
                  onChange={(e) =>
                    update('type', e.target.value as AssetType)
                  }
                >
                  <option value="ETF">ETF</option>
                  <option value="Stock">Stock</option>
                </select>
              </label>
              <label className="field">
                <span className="field__label">Sector</span>
                <input
                  className="field__input"
                  value={form.sector}
                  onChange={(e) => update('sector', e.target.value)}
                  placeholder="e.g. Technology"
                />
              </label>
              <label className="field">
                <span className="field__label">Region</span>
                <input
                  className="field__input"
                  value={form.region}
                  onChange={(e) => update('region', e.target.value)}
                  placeholder="e.g. North America"
                />
              </label>
              <label className="field">
                <span className="field__label">Market value (USD)</span>
                <input
                  className="field__input"
                  type="number"
                  min={1}
                  step={1}
                  value={form.marketValue || ''}
                  onChange={(e) =>
                    update('marketValue', Number(e.target.value) || 0)
                  }
                  required
                />
              </label>
              <label className="field">
                <span className="field__label">Day change (%)</span>
                <input
                  className="field__input"
                  type="number"
                  step={0.01}
                  value={form.dayChangePct}
                  onChange={(e) =>
                    update('dayChangePct', Number(e.target.value) || 0)
                  }
                />
              </label>
              <label className="field">
                <span className="field__label">Total return (%)</span>
                <input
                  className="field__input"
                  type="number"
                  step={0.01}
                  value={form.totalReturnPct}
                  onChange={(e) =>
                    update('totalReturnPct', Number(e.target.value) || 0)
                  }
                />
              </label>
              <div className="modal__actions">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

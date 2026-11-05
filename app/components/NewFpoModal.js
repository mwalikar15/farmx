'use client';

import { useState } from 'react';
import { api } from '../lib/api';

export default function NewFpoModal({ onFpoCreated }) {
  const [formData, setFormData] = useState({
    name: '',
    registration_no: '',
    address: '',
    state: 'Uttar Pradesh',
    district: '',
    contact_person: '',
    contact_phone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Organisation Name is required.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await api.createFpo(formData);
      if (res?.fpo) {
        if (onFpoCreated) onFpoCreated(res.fpo);
        setFormData({
          name: '',
          registration_no: '',
          address: '',
          state: 'Uttar Pradesh',
          district: '',
          contact_person: '',
          contact_phone: '',
        });
        const closeBtn = document.getElementById('newFpoModalCloseBtn');
        if (closeBtn) closeBtn.click();
      }
    } catch (err) {
      setError(err.message || 'Failed to create organisation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal fade" id="newFpoModal" tabIndex="-1" aria-labelledby="newFpoModalLabel" aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow" style={{ borderRadius: '16px' }}>
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-bold" id="newFpoModalLabel">Add New Organisation</h5>
            <button id="newFpoModalCloseBtn" type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2 small">{error}</div>}
              
              <div className="mb-3">
                <label className="form-label small fw-semibold">Organisation Name *</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="e.g. Awadh Farmers Producer Co. Ltd."
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Registration No.</label>
                  <input
                    type="text"
                    name="registration_no"
                    className="form-control"
                    placeholder="e.g. U01409UP2021PTC1456"
                    value={formData.registration_no}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">District</label>
                  <input
                    type="text"
                    name="district"
                    className="form-control"
                    placeholder="e.g. Lucknow"
                    value={formData.district}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">State</label>
                <input
                  type="text"
                  name="state"
                  className="form-control"
                  value={formData.state}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Address</label>
                <textarea
                  name="address"
                  className="form-control"
                  rows="2"
                  placeholder="Village / Block / Address"
                  value={formData.address}
                  onChange={handleChange}
                ></textarea>
              </div>

              <div className="row g-2 mb-2">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Contact Person</label>
                  <input
                    type="text"
                    name="contact_person"
                    className="form-control"
                    placeholder="Key Person Name"
                    value={formData.contact_person}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Contact Phone</label>
                  <input
                    type="text"
                    name="contact_phone"
                    className="form-control"
                    placeholder="Phone number"
                    value={formData.contact_phone}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer border-0 pt-0">
              <button type="button" className="btn btn-light" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                Save Organisation
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useMemo, useEffect } from 'react';
import {
  DELIVERY_TYPE_WITHIN,
  DELIVERY_TYPE_SCHEDULED,
  MSG_DELIVERY_TITLE,
  MSG_DELIVERY_HINT,
  MSG_DELIVERY_WITHIN_LABEL,
  MSG_DELIVERY_WITHIN_DESC,
  MSG_DELIVERY_SCHEDULED_LABEL,
  MSG_DELIVERY_SCHEDULED_DESC,
  MSG_DELIVERY_DATE_LABEL,
  MSG_DELIVERY_TIME_LABEL,
  MSG_DELIVERY_MIN_DATE,
  MSG_DELIVERY_CONTINUE,
  MSG_DELIVERY_UNTIL,
} from '../constants/delivery';
import {
  getMinDeliveryDate,
  getWithinDeliveryEndDate,
  toDateInputValue,
  isDateBeforeMinDelivery,
  DELIVERY_TIME_SLOTS,
  buildWithinDeliveryChoice,
  buildScheduledDeliveryChoice,
} from '../utils/deliverySchedule';
import { formatDeliveryDate } from '../utils/orderTracking';
import './DeliveryScheduleModal.css';

const DeliveryScheduleModal = ({ isOpen, onClose, onConfirm }) => {
  const [deliveryType, setDeliveryType] = useState(DELIVERY_TYPE_WITHIN);
  const [dateValue, setDateValue] = useState('');
  const [timeValue, setTimeValue] = useState('12:00');
  const [dateError, setDateError] = useState('');

  const minDate = useMemo(() => getMinDeliveryDate(), [isOpen]);
  const minDateStr = toDateInputValue(minDate);
  const withinEnd = useMemo(
    () => formatDeliveryDate(getWithinDeliveryEndDate()),
    [isOpen],
  );

  useEffect(() => {
    if (isOpen) {
      setDeliveryType(DELIVERY_TYPE_WITHIN);
      setDateValue(minDateStr);
      setTimeValue('12:00');
      setDateError('');
    }
  }, [isOpen, minDateStr]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (deliveryType === DELIVERY_TYPE_WITHIN) {
      onConfirm(buildWithinDeliveryChoice());
      return;
    }
    if (isDateBeforeMinDelivery(dateValue)) {
      setDateError(MSG_DELIVERY_MIN_DATE);
      return;
    }
    setDateError('');
    onConfirm(buildScheduledDeliveryChoice(dateValue, timeValue));
  };

  const canSubmit =
    deliveryType === DELIVERY_TYPE_WITHIN ||
    (dateValue && !isDateBeforeMinDelivery(dateValue));

  return (
    <div className="checkout-modal-overlay" role="presentation">
      <form
        className="checkout-modal glass delivery-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delivery-title"
        onSubmit={handleSubmit}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          &times;
        </button>
        <h2 id="delivery-title">{MSG_DELIVERY_TITLE}</h2>
        <p className="delivery-hint">{MSG_DELIVERY_HINT}</p>

        <div
          className="delivery-options"
          role="radiogroup"
          aria-label="Tipo de entrega"
        >
          <label
            className={`delivery-option ${
              deliveryType === DELIVERY_TYPE_WITHIN ? 'selected' : ''
            }`}
          >
            <input
              type="radio"
              name="deliveryType"
              value={DELIVERY_TYPE_WITHIN}
              checked={deliveryType === DELIVERY_TYPE_WITHIN}
              onChange={() => setDeliveryType(DELIVERY_TYPE_WITHIN)}
            />
            <span className="delivery-option-title">
              {MSG_DELIVERY_WITHIN_LABEL}
            </span>
            <span className="delivery-option-desc">
              {MSG_DELIVERY_WITHIN_DESC}
            </span>
            <span className="delivery-option-date">
              {MSG_DELIVERY_UNTIL} <strong>{withinEnd}</strong>
            </span>
          </label>

          <label
            className={`delivery-option ${
              deliveryType === DELIVERY_TYPE_SCHEDULED ? 'selected' : ''
            }`}
          >
            <input
              type="radio"
              name="deliveryType"
              value={DELIVERY_TYPE_SCHEDULED}
              checked={deliveryType === DELIVERY_TYPE_SCHEDULED}
              onChange={() => setDeliveryType(DELIVERY_TYPE_SCHEDULED)}
            />
            <span className="delivery-option-title">
              {MSG_DELIVERY_SCHEDULED_LABEL}
            </span>
            <span className="delivery-option-desc">
              {MSG_DELIVERY_SCHEDULED_DESC}
            </span>
          </label>
        </div>

        {deliveryType === DELIVERY_TYPE_SCHEDULED && (
          <div className="delivery-schedule-fields">
            <div className="delivery-field">
              <label htmlFor="delivery-date">{MSG_DELIVERY_DATE_LABEL}</label>
              <input
                id="delivery-date"
                type="date"
                min={minDateStr}
                value={dateValue}
                onChange={(e) => {
                  setDateValue(e.target.value);
                  setDateError('');
                }}
                required
              />
              <p className="delivery-min-hint">
                Primera fecha: <strong>{formatDeliveryDate(minDate)}</strong>
              </p>
              {dateError && (
                <p className="delivery-field-error" role="alert">
                  {dateError}
                </p>
              )}
            </div>
            <div className="delivery-field">
              <label htmlFor="delivery-time">{MSG_DELIVERY_TIME_LABEL}</label>
              <select
                id="delivery-time"
                value={timeValue}
                onChange={(e) => setTimeValue(e.target.value)}
              >
                {DELIVERY_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot} hrs
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn-modal primary"
          disabled={!canSubmit}
        >
          {MSG_DELIVERY_CONTINUE}
        </button>
      </form>
    </div>
  );
};

export default DeliveryScheduleModal;

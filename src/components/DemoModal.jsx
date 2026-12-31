import React from 'react';
import { X, ArrowUpRight, CheckCircle2, Calendar, ShoppingBag } from 'lucide-react';

export default function DemoModal({
  demo,
  modalState,
  onClose,
  onSelectSlot,
  onAddToBag,
  onBackToItem,
  onPlaceOrder,
  onRequestViewing,
  onBrowseListings,
}) {
  if (!modalState) return null;

  const isWide =
    modalState.type === 'booking-slots' ||
    modalState.type === 'booking-confirm' ||
    demo.id === 'stillwell-homes';

  const stripArrow = (s = '') => s.replace(/\s*↗\s*$/, '');

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`modal-card ${isWide ? 'modal-card--wide' : ''}`}
        style={{ backgroundColor: demo.theme.bg, color: demo.theme.text }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Booking Slots */}
        {modalState.type === 'booking-slots' && (
          <>
            <div className="modal-header">
              <span className="modal-eyebrow mono">{demo.bookingModal.eyebrow}</span>
              <button type="button" className="modal-close-btn btn-icon" onClick={onClose}>
                <span>Close</span>
                <X size={14} />
              </button>
            </div>
            <h3 className="modal-title modal-title--lg">{demo.bookingModal.title}</h3>
            <p className="modal-subtitle-strong">
              {modalState.item ? modalState.item.subtitle : demo.bookingModal.subtitle}
            </p>
            <p className="modal-body">{demo.bookingModal.prompt}</p>
            <div className="modal-actions-row">
              {demo.bookingModal.slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className="modal-action-accent btn-icon"
                  onClick={() => onSelectSlot(slot, modalState.item)}
                >
                  <Calendar size={14} />
                  <span>{slot}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* 2. Booking Confirmation */}
        {modalState.type === 'booking-confirm' && (
          <>
            <div className="modal-header">
              <span className="modal-eyebrow mono">{demo.bookingModal.confirmEyebrow}</span>
              <button type="button" className="modal-close-btn btn-icon" onClick={onClose}>
                <span>Close</span>
                <X size={14} />
              </button>
            </div>
            <h3 className="modal-title btn-icon" style={{ fontSize: '28px' }}>
              <CheckCircle2 size={24} />
              <span>{demo.bookingModal.confirmTitle}</span>
            </h3>
            <p className="modal-body">
              {demo.bookingModal.confirmMessage(modalState.slot, modalState.item)}
            </p>
            <button type="button" className="modal-action-accent" onClick={onClose}>
              Back to the website
            </button>
          </>
        )}

        {/* 3. Commerce Product Details */}
        {modalState.type === 'product-detail' && (
          <>
            <div className="modal-header">
              <span className="modal-eyebrow mono">{demo.commerceModal.detailsEyebrow}</span>
              <button type="button" className="modal-close-btn btn-icon" onClick={onClose}>
                <span>Close</span>
                <X size={14} />
              </button>
            </div>
            <img
              src={modalState.item.image}
              alt={modalState.item.modalTitle || modalState.item.title}
              className="modal-product-img"
            />
            <span className="modal-eyebrow mono" style={{ fontSize: '11px' }}>
              {modalState.item.meta}
            </span>
            <h3 className="modal-title">{modalState.item.modalTitle || modalState.item.title}</h3>
            <p className="modal-body">{modalState.item.fullDescription}</p>
            <div className="modal-purchase-row">
              <span className="modal-price">{modalState.item.price}</span>
              <button
                type="button"
                className="modal-action-accent btn-icon"
                onClick={() => onAddToBag(modalState.item)}
              >
                <ShoppingBag size={14} />
                <span>{stripArrow(modalState.item.addLabel)}</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </>
        )}

        {/* 4. Commerce Bag Empty */}
        {modalState.type === 'bag-empty' && (
          <>
            <div className="modal-header">
              <span className="modal-eyebrow mono">{demo.commerceModal.bagEyebrow}</span>
              <button type="button" className="modal-close-btn btn-icon" onClick={onClose}>
                <span>Close</span>
                <X size={14} />
              </button>
            </div>
            <h3 className="modal-title" style={{ fontSize: '27px' }}>
              {demo.commerceModal.emptyTitle}
            </h3>
            <p className="modal-body" style={{ fontSize: '15px' }}>
              {demo.commerceModal.emptySubtitle}
            </p>
            <button type="button" className="modal-action-accent" onClick={onClose}>
              {demo.commerceModal.continueLabel}
            </button>
          </>
        )}

        {/* 5. Commerce Bag Filled */}
        {modalState.type === 'bag-filled' && (
          <>
            <div className="modal-header">
              <span className="modal-eyebrow mono">{demo.commerceModal.bagEyebrow}</span>
              <button type="button" className="modal-close-btn btn-icon" onClick={onClose}>
                <span>Close</span>
                <X size={14} />
              </button>
            </div>
            <h3 className="modal-title" style={{ fontSize: '28px' }}>
              {demo.commerceModal.bagTitle}
            </h3>
            <div className="modal-order-line">
              <p className="modal-order-item-title">
                {modalState.item.modalTitle || modalState.item.title}
              </p>
              <p className="modal-order-item-meta">{modalState.item.qtyMeta}</p>
            </div>
            <div className="modal-total-row">
              <span className="modal-total-label">Sample total</span>
              <span className="modal-total-value">{modalState.item.price}</span>
            </div>
            <p className="modal-body" style={{ fontSize: '12px' }}>
              Single-item demo. No payment or fulfilment.
            </p>
            <div className="modal-actions-row">
              <button type="button" className="modal-action-accent btn-icon" onClick={onPlaceOrder}>
                <span>Place sample order</span>
                <ArrowUpRight size={14} />
              </button>
              <button
                type="button"
                className="modal-action-surface"
                onClick={() => onBackToItem(modalState.item)}
              >
                Back to item
              </button>
            </div>
          </>
        )}

        {/* 6. Commerce Order Complete */}
        {modalState.type === 'order-complete' && (
          <>
            <div className="modal-header">
              <span className="modal-eyebrow mono">{demo.commerceModal.orderEyebrow}</span>
              <button type="button" className="modal-close-btn btn-icon" onClick={onClose}>
                <span>Close</span>
                <X size={14} />
              </button>
            </div>
            <h3 className="modal-title btn-icon" style={{ fontSize: '28px' }}>
              <CheckCircle2 size={24} />
              <span>Sample order complete</span>
            </h3>
            <p className="modal-body" style={{ fontSize: '15px' }}>
              No payment was collected and no order was sent.
            </p>
            <button type="button" className="modal-action-accent" onClick={onClose}>
              Return to the store
            </button>
          </>
        )}

        {/* 7. Real Estate General Enquiry */}
        {modalState.type === 'realestate-enquire' && (
          <>
            <div className="modal-header">
              <span className="modal-eyebrow mono">{demo.realEstateModal.enquireEyebrow}</span>
              <button type="button" className="modal-close-btn btn-icon" onClick={onClose}>
                <span>Close</span>
                <X size={14} />
              </button>
            </div>
            <h3 className="modal-title" style={{ fontSize: '29px' }}>
              {demo.realEstateModal.enquireTitle}
            </h3>
            <p className="modal-body" style={{ fontSize: '15px' }}>
              {demo.realEstateModal.enquireBody}
            </p>
            <button type="button" className="modal-action-accent" onClick={onBrowseListings}>
              {demo.realEstateModal.enquireButton}
            </button>
          </>
        )}

        {/* 8. Real Estate Listing Details */}
        {modalState.type === 'listing-detail' && (
          <>
            <div className="modal-header">
              <span className="modal-eyebrow mono">{demo.realEstateModal.detailsEyebrow}</span>
              <button type="button" className="modal-close-btn btn-icon" onClick={onClose}>
                <span>Close</span>
                <X size={14} />
              </button>
            </div>
            <img
              src={modalState.item.image}
              alt={modalState.item.title}
              className="modal-product-img"
              style={{ height: '169px' }}
            />
            <span className="modal-eyebrow mono" style={{ fontSize: '11px' }}>
              {modalState.item.meta}
            </span>
            <h3 className="modal-title" style={{ fontSize: '27px' }}>
              {modalState.item.title}
            </h3>
            <p className="modal-body">{modalState.item.fullDescription}</p>
            <div className="modal-purchase-row">
              <span className="modal-price">{modalState.item.price}</span>
              <button
                type="button"
                className="modal-action-accent btn-icon"
                onClick={() => onRequestViewing(modalState.item)}
              >
                <span>Request a viewing</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </>
        )}

        {/* 9. Real Estate Viewing Preview */}
        {modalState.type === 'listing-confirm' && (
          <>
            <div className="modal-header">
              <span className="modal-eyebrow mono">{demo.realEstateModal.previewEyebrow}</span>
              <button type="button" className="modal-close-btn btn-icon" onClick={onClose}>
                <span>Close</span>
                <X size={14} />
              </button>
            </div>
            <h3 className="modal-title btn-icon" style={{ fontSize: '28px' }}>
              <CheckCircle2 size={24} />
              <span>{demo.realEstateModal.previewTitle}</span>
            </h3>
            <p className="modal-body">
              {demo.realEstateModal.previewMessage(modalState.item)}
            </p>
            <button type="button" className="modal-action-accent" onClick={onClose}>
              Back to the website
            </button>
          </>
        )}
      </div>
    </div>
  );
}

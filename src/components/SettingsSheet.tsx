import React from 'react';
import Modal from './ui/Modal';
import SegmentedControl from './SegmentedControl';
import ZoomControl from './ZoomControl';
import DonationButtons from './DonationButtons';
import './SettingsSheet.css';

type SettingsSheetProps = {
  isLightTheme: boolean;
  useLocalTime: boolean;
  onToggleTime: (useLocal: boolean) => void;
  onSetTheme: (isLight: boolean) => void;
  contentScale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onClose: () => void;
};

const SettingsSheet: React.FC<SettingsSheetProps> = ({
  isLightTheme,
  useLocalTime,
  onToggleTime,
  onSetTheme,
  contentScale,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  onClose,
}) => (
  <Modal
    title="Настройки расписания"
    onClose={onClose}
    variant="sheet"
    theme={isLightTheme ? 'light' : 'dark'}
    className="settings-sheet"
    bodyClassName="settings-sheet__body"
  >
    <div className="settings-sheet__section">
      <h3 className="settings-sheet__label" id="settings-time-label">
        Время начала событий
      </h3>
      <SegmentedControl
        label="Время начала событий"
        value={useLocalTime ? 'local' : 'msk'}
        options={[
          { value: 'msk', label: 'МСК' },
          { value: 'local', label: 'Мой часовой пояс' },
        ]}
        onChange={value => onToggleTime(value === 'local')}
      />
    </div>

    <div className="settings-sheet__section">
      <h3 className="settings-sheet__label">Масштаб расписания</h3>
      <ZoomControl
        scale={contentScale}
        onZoomIn={onZoomIn}
        onZoomOut={onZoomOut}
        onReset={onZoomReset}
      />
    </div>

    <div className="settings-sheet__section">
      <h3 className="settings-sheet__label">Оформление</h3>
      <SegmentedControl
        label="Оформление"
        value={isLightTheme ? 'light' : 'dark'}
        options={[
          { value: 'dark', label: 'Тёмная тема' },
          { value: 'light', label: 'Светлая тема' },
        ]}
        onChange={value => onSetTheme(value === 'light')}
      />
    </div>

    <div className="settings-sheet__section">
      <h3 className="settings-sheet__label">Поддержать проект</h3>
      <DonationButtons />
    </div>

    <p className="settings-sheet__note">
      Выбранные параметры запоминаются на этом устройстве.
    </p>
  </Modal>
);

export default SettingsSheet;

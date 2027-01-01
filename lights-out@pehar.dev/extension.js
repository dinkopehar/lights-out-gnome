import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import St from 'gi://St';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

const MODES = {light: 'Light', dark: 'Dark', auto: 'Automatic'};

export default class LightsOut extends Extension {
    enable() {
        this._interface = new Gio.Settings({schema_id: 'org.gnome.desktop.interface'});
        // Night Light's manual hours, which apply even while Night Light is off.
        this._schedule = new Gio.Settings({schema_id: 'org.gnome.settings-daemon.plugins.color'});
        // A plain file, so the linked checkout needs no compiled settings schema.
        this._modeFile = GLib.build_filenamev([GLib.get_user_state_dir(), this.uuid, 'mode']);
        this._mode = this._loadMode();
        this._daytime = null;
        this._addIndicator();
        this._schedule.connectObject('changed', () => this._update(), this);
        this._interface.connectObject('changed::color-scheme', () => this._styleChanged(), this);
        Main.sessionMode.connectObject('updated', () => this._showIndicator(), this);
        // Polling, not one timeout per switch: those drift across suspend and time zone changes.
        this._timer = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 60, () => {
            this._update();
            return GLib.SOURCE_CONTINUE;
        });
        this._update();
    }

    // Uses the unlock-dialog session mode: staying enabled on the lock screen keeps the schedule
    // running there, and unlocking does not undo a style picked by hand.
    disable() {
        GLib.source_remove(this._timer);
        Main.sessionMode.disconnectObject(this);
        this._schedule.disconnectObject(this);
        this._interface.disconnectObject(this);
        this._indicator.destroy();
        this._indicator = null;
        this._icon = null;
        this._items = null;
        this._schedule = null;
        this._interface = null;
    }

    _addIndicator() {
        this._indicator = new PanelMenu.Button(0.5, 'Lights Out');
        this._icon = new St.Icon({style_class: 'system-status-icon'});
        this._indicator.add_child(this._icon);
        this._items = Object.entries(MODES).map(([mode, label]) => {
            const item = new PopupMenu.PopupMenuItem(label);
            item.connect('activate', () => this._setMode(mode));
            this._indicator.menu.addMenuItem(item);
            return [mode, item];
        });
        Main.panel.addToStatusArea(this.uuid, this._indicator);
        this._showIndicator();
    }

    _showIndicator() {
        this._indicator.visible = !Main.sessionMode.isLocked;
    }

    _loadMode() {
        try {
            const [, bytes] = GLib.file_get_contents(this._modeFile);
            const mode = new TextDecoder().decode(bytes).trim();
            return Object.hasOwn(MODES, mode) ? mode : 'auto';
        } catch {
            return 'auto'; // nothing picked yet
        }
    }

    _saveMode(mode) {
        this._mode = mode;
        GLib.mkdir_with_parents(GLib.path_get_dirname(this._modeFile), 0o700);
        GLib.file_set_contents(this._modeFile, mode);
    }

    _setMode(mode) {
        this._saveMode(mode);
        this._daytime = null; // so Automatic applies at once
        this._update();
    }

    // A style picked elsewhere (quick settings) replaces a fixed mode; Automatic keeps it until the next switch.
    _styleChanged() {
        const style = this._interface.get_string('color-scheme') === 'prefer-dark' ? 'dark' : 'light';
        if (this._mode === 'auto' || this._mode === style)
            return;
        this._saveMode(style);
        this._refreshIndicator();
    }

    _update() {
        if (this._mode !== 'auto') {
            this._applyStyle(this._mode === 'light');
        } else {
            const daytime = this._isDaytime();
            // Only on a change, so a style picked by hand lasts until the next switch.
            if (daytime !== this._daytime) {
                this._daytime = daytime;
                this._applyStyle(daytime);
            }
        }
        this._refreshIndicator();
    }

    _isDaytime() {
        const now = new Date();
        const hour = now.getHours() + now.getMinutes() / 60;
        const from = this._schedule.get_double('night-light-schedule-from');
        const to = this._schedule.get_double('night-light-schedule-to');
        // Night usually crosses midnight, e.g. 20 to 6.
        return from > to ? hour >= to && hour < from : hour < from || hour >= to;
    }

    _applyStyle(light) {
        this._interface.set_string('color-scheme', light ? 'default' : 'prefer-dark');
    }

    _refreshIndicator() {
        const icons = {
            light: 'weather-clear-symbolic',
            dark: 'weather-clear-night-symbolic',
            auto: this._daytime ? 'daytime-sunrise-symbolic' : 'daytime-sunset-symbolic',
        };
        this._icon.icon_name = icons[this._mode];
        for (const [mode, item] of this._items)
            item.setOrnament(mode === this._mode ? PopupMenu.Ornament.DOT : PopupMenu.Ornament.NONE);
    }
}

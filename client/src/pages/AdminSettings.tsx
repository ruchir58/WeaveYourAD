import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import toast from 'react-hot-toast';
import api from '../configs/axios';

const defaults = { maintenanceMode: false, maxImageGenerations: 100, maxVideoGenerations: 50, defaultUserCredits: 20, supportedLanguages: ['English', 'Hindi'] };

const AdminSettings = () => {
    const { getToken } = useAuth();
    const [settings, setSettings] = useState<any>(defaults);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const token = await getToken();
                const { data } = await api.get('/api/admin/settings', { headers: { Authorization: `Bearer ${token}` } });
                const values = data.data.reduce((result: any, item: any) => ({ ...result, [item.key]: item.value }), {});
                setSettings({ ...defaults, ...values });
            } catch { toast.error('Unable to load settings'); } finally { setLoading(false); }
        };
        load();
    }, [getToken]);

    const save = async () => {
        try {
            const token = await getToken();
            await api.patch('/api/admin/settings', settings, { headers: { Authorization: `Bearer ${token}` } });
            toast.success('Settings saved');
        } catch (error: any) { toast.error(error?.response?.data?.message || 'Unable to save settings'); }
    };

    if (loading) return <div className="py-20 text-center text-gray-400">Loading settings...</div>;
    return <div className="glass-panel rounded-xl p-6 max-w-3xl space-y-6">
        <label className="flex items-center justify-between border-b border-white/10 pb-4"><span>Maintenance mode</span><input type="checkbox" checked={settings.maintenanceMode} onChange={(event) => setSettings({ ...settings, maintenanceMode: event.target.checked })} /></label>
        <div className="grid sm:grid-cols-3 gap-4">{[['defaultUserCredits', 'Default user credits'], ['maxImageGenerations', 'Max image generations'], ['maxVideoGenerations', 'Max video generations']].map(([key, label]) => <label key={key} className="text-sm text-gray-400">{label}<input type="number" min="0" value={settings[key]} onChange={(event) => setSettings({ ...settings, [key]: Number(event.target.value) })} className="mt-2 w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" /></label>)}</div>
        <label className="block text-sm text-gray-400">Supported languages<input value={settings.supportedLanguages.join(', ')} onChange={(event) => setSettings({ ...settings, supportedLanguages: event.target.value.split(',').map((value: string) => value.trim()).filter(Boolean) })} className="mt-2 w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" /></label>
        <button onClick={save} className="rounded-lg bg-violet-500 px-4 py-2 text-sm">Save Settings</button>
    </div>;
};

export default AdminSettings;

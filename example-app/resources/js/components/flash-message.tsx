import { usePage } from '@inertiajs/react';

type Flash = {
    success?: string;
    error?: string;
};

export default function FlashMessage() {
    const { flash } = usePage<{ flash: Flash }>().props;
    return (
        <>
            {flash?.success && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                    {flash.success}
                </div>
            )}
            {flash?.error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {flash.error}
                </div>
            )}
        </>
    );
}
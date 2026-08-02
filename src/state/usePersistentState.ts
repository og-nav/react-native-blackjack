import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Like useState, but the value is loaded from and saved to AsyncStorage so it
 * survives app restarts. Returns [value, setValue, loaded].
 */
export function usePersistentState<T>(
	key: string,
	initialValue: T
): [T, (update: T | ((prev: T) => T)) => void, boolean] {
	const [value, setValue] = useState<T>(initialValue);
	const [loaded, setLoaded] = useState(false);
	const storageKey = `blackjack:${key}`;
	const mounted = useRef(true);

	useEffect(() => {
		mounted.current = true;
		AsyncStorage.getItem(storageKey)
			.then((stored) => {
				if (mounted.current && stored != null) {
					setValue(JSON.parse(stored));
				}
			})
			.catch(() => {
				// Corrupt/missing storage: keep the default value.
			})
			.finally(() => {
				if (mounted.current) setLoaded(true);
			});
		return () => {
			mounted.current = false;
		};
	}, [storageKey]);

	const setAndPersist = useCallback(
		(update: T | ((prev: T) => T)) => {
			setValue((prev) => {
				const next =
					typeof update === 'function'
						? (update as (p: T) => T)(prev)
						: update;
				AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch(
					() => {
						// Persisting is best-effort; the in-memory value still updates.
					}
				);
				return next;
			});
		},
		[storageKey]
	);

	return [value, setAndPersist, loaded];
}

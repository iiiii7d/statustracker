export const loading = ref(0);
export const wrapLoading =
  <T>(f: () => Promise<T>): (() => Promise<T>) =>
  async () => {
    loading.value += 1;
    try {
      return await f();
    } finally {
      loading.value -= 1;
    }
  };

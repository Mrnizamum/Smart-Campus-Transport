export class InMemoryFirestore {
  private collections: Map<string, Map<string, any>> = new Map();

  private getCollection(name: string): Map<string, any> {
    if (!this.collections.has(name)) {
      this.collections.set(name, new Map());
    }
    return this.collections.get(name)!;
  }

  public collection(name: string) {
    const self = this;
    const colMap = this.getCollection(name);

    return {
      doc(id: string) {
        return {
          async get() {
            const data = colMap.get(id);
            return {
              exists: !!data,
              data: () => (data ? { ...data } : undefined),
            };
          },
          async set(data: any) {
            colMap.set(id, { ...data });
          },
          async update(data: any) {
            const existing = colMap.get(id) || {};
            colMap.set(id, { ...existing, ...data });
          },
        };
      },
      where(field: string, op: string, val: any) {
        const queryBuilder = {
          whereClause: [{ field, op, val }],
          where(f: string, o: string, v: any) {
            queryBuilder.whereClause.push({ field: f, op: o, val: v });
            return queryBuilder;
          },
          limit(_n: number) {
            return queryBuilder;
          },
          async get() {
            const docs = Array.from(colMap.entries())
              .filter(([_, item]) => {
                return queryBuilder.whereClause.every((clause) => {
                  if (clause.op === '==') return item[clause.field] === clause.val;
                  return true;
                });
              })
              .map(([id, item]) => ({
                id,
                exists: true,
                data: () => ({ ...item }),
              }));

            return {
              empty: docs.length === 0,
              docs,
            };
          },
        };
        return queryBuilder;
      },
      async get() {
        const docs = Array.from(colMap.entries()).map(([id, item]) => ({
          id,
          exists: true,
          data: () => ({ ...item }),
        }));
        return {
          empty: docs.length === 0,
          docs,
        };
      },
    };
  }

  public async runTransaction(updateFunction: (transaction: any) => Promise<any>) {
    const self = this;
    const transaction = {
      async get(docRef: any) {
        return docRef.get();
      },
      set(docRef: any, data: any) {
        docRef.set(data);
      },
      update(docRef: any, data: any) {
        docRef.update(data);
      },
    };
    return updateFunction(transaction);
  }

  public batch() {
    const self = this;
    const ops: Array<() => Promise<void>> = [];
    return {
      set(docRef: any, data: any) {
        ops.push(async () => {
          await docRef.set(data);
        });
      },
      async commit() {
        for (const op of ops) {
          await op();
        }
      },
    };
  }

  public clear() {
    this.collections.clear();
  }
}

export const mockDb = new InMemoryFirestore();

import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/constants';
import { Student } from '../types';

export class StudentRepository {
  private collection = db.collection(COLLECTIONS.STUDENTS);

  public async findById(studentId: string): Promise<Student | null> {
    const doc = await this.collection.doc(studentId).get();
    if (!doc.exists) return null;
    return doc.data() as Student;
  }

  public async findByUserId(userId: string): Promise<Student | null> {
    const snapshot = await this.collection.where('userId', '==', userId).limit(1).get();
    if (snapshot.empty) return null;
    return snapshot.docs[0].data() as Student;
  }

  public async create(student: Student): Promise<Student> {
    await this.collection.doc(student.studentId).set(student);
    return student;
  }

  public async update(studentId: string, data: Partial<Student>): Promise<void> {
    await this.collection.doc(studentId).update({
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }

  public async listAll(): Promise<Student[]> {
    const snapshot = await this.collection.get();
    return snapshot.docs.map((doc: any) => doc.data() as Student);
  }
}

#!/bin/bash
sed -i '/const deletePromises = querySnapshot.docs.map/a\
    const paperSnapshot = await getDocs(collection(db, "paper_trades"));\
    const paperPromises = paperSnapshot.docs.map(docSnap => deleteDoc(doc(db, "paper_trades", docSnap.id)));\
    await Promise.all(paperPromises);' components/PropFirmView.tsx

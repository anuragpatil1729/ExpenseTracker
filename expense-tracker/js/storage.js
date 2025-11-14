(function(global){
  const KEY = 'expense_tracker_v1';

  function generateId(){
    return 'e_' + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
  }

  function getExpenses(){
    try{
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    }catch(e){
      console.error('Failed to parse expenses', e);
      return [];
    }
  }

  function saveExpenses(list){
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function addExpense(exp){
    const list = getExpenses();
    const item = Object.assign({id: generateId()}, exp);
    list.push(item);
    saveExpenses(list);
    return item;
  }

  function updateExpense(id, data){
    const list = getExpenses();
    const i = list.findIndex(x=>x.id===id);
    if(i===-1) return null;
    list[i] = Object.assign({}, list[i], data);
    saveExpenses(list);
    return list[i];
  }

  function deleteExpense(id){
    let list = getExpenses();
    const before = list.length;
    list = list.filter(x=>x.id!==id);
    saveExpenses(list);
    return list.length < before;
  }

  global.StorageAPI = {getExpenses, saveExpenses, addExpense, updateExpense, deleteExpense};
})(window);
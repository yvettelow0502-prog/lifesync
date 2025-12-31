
import React, { useState, useEffect } from 'react';
import { Transaction, Account, SavingsGoal } from '../types';
import { financeService } from '../services/storageService';
import { showToast } from './Toast';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { ArrowRightLeft, Plus, Trash2, Calendar, CreditCard, Edit2, Wallet, TrendingUp, PiggyBank, Save, ChevronDown, ChevronUp, X } from 'lucide-react';

export const FinanceHealth: React.FC = () => {
  const [subTab, setSubTab] = useState<'overview' | 'accounts'>('overview');
  const [txs, setTxs] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [budget, setBudget] = useState(0);

  // UI State
  const [visibleCount, setVisibleCount] = useState(20);
  const [showForm, setShowForm] = useState(false); // Mobile Collapsible Form

  // Form State
  const [txDate, setTxDate] = useState(new Date().toLocaleDateString('en-CA'));
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [type, setType] = useState<Transaction['type']>('expense');
  const [category, setCategory] = useState('General');
  const [selectedAcc, setSelectedAcc] = useState(''); 
  const [targetAcc, setTargetAcc] = useState(''); 
  const [targetGoal, setTargetGoal] = useState(''); 
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  
  const [transferMode, setTransferMode] = useState<'account' | 'goal'>('account');
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [viewingAccId, setViewingAccId] = useState<string | null>(null);

  useEffect(() => {
    refreshData();
    // Auto open form on Desktop (simple check width)
    if (window.innerWidth > 768) setShowForm(true);
  }, []);

  const refreshData = () => {
    setTxs(financeService.getTransactions());
    const accs = financeService.getAccounts();
    setAccounts(accs);
    if(accs.length > 0 && !selectedAcc) setSelectedAcc(accs[0].id);
    setGoals(financeService.getGoals());
    setBudget(financeService.getBudgets().monthly);
  };

  const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value) || 0;
    setBudget(val);
    const b = financeService.getBudgets();
    financeService.saveBudgets({ ...b, monthly: val });
  };

  const saveTx = () => {
    if (!amount || !desc || !selectedAcc) {
      showToast("Please fill in Amount, Account and Description.", 'warning');
      return;
    }
    const val = parseFloat(amount) || 0;
    
    const finalTargetAcc = (type === 'transfer' && transferMode === 'account') ? targetAcc : undefined;
    const finalTargetGoal = (type === 'transfer' && transferMode === 'goal') ? targetGoal : undefined;

    const txData: Transaction = {
      id: editingTxId || Date.now().toString(),
      date: new Date(txDate).toISOString(),
      amount: val,
      type,
      category,
      description: desc,
      accountId: selectedAcc,
      toAccountId: finalTargetAcc,
      toGoalId: finalTargetGoal
    };

    let updatedTxs;
    if (editingTxId) {
      updatedTxs = txs.map(t => t.id === editingTxId ? txData : t);
      showToast('Updated successfully.', 'success');
    } else {
      updatedTxs = [txData, ...txs].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      if (type === 'transfer' && finalTargetGoal) {
        const updatedGoals = goals.map(g => g.id === finalTargetGoal ? { ...g, currentAmount: g.currentAmount + val } : g);
        setGoals(updatedGoals);
        financeService.saveGoals(updatedGoals);
        showToast('Saved to goal!', 'success');
      } else {
        showToast('Saved!', 'success');
      }
    }

    setTxs(updatedTxs);
    financeService.saveTransactions(updatedTxs);

    // Reset Form
    setAmount('');
    setDesc('');
    setEditingTxId(null);
    if(window.innerWidth < 768) setShowForm(false); // Close on mobile after save
  };

  const editTx = (t: Transaction) => {
    setEditingTxId(t.id);
    setTxDate(new Date(t.date).toLocaleDateString('en-CA'));
    setAmount(t.amount.toString());
    setDesc(t.description);
    setType(t.type);
    setCategory(t.category);
    setSelectedAcc(t.accountId);
    
    if (t.type === 'transfer') {
      if (t.toGoalId) {
        setTransferMode('goal');
        setTargetGoal(t.toGoalId);
      } else {
        setTransferMode('account');
        setTargetAcc(t.toAccountId || '');
      }
    }

    setSubTab('overview');
    setShowForm(true);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const deleteTx = (id: string) => {
    if (confirm("Delete this transaction?")) {
       const updatedTxs = txs.filter(t => t.id !== id);
       setTxs(updatedTxs);
       financeService.saveTransactions(updatedTxs);
    }
  };

  const addGoal = () => {
    if(!newGoalName || !newGoalTarget) return;
    const g: SavingsGoal = { 
      id: Date.now().toString(), 
      name: newGoalName, 
      targetAmount: parseFloat(newGoalTarget) || 0, 
      currentAmount: 0 
    };
    const updated = [...goals, g];
    setGoals(updated);
    financeService.saveGoals(updated);
    setNewGoalName('');
    setNewGoalTarget('');
    showToast('Goal added!', 'success');
  };

  const deleteGoal = (id: string) => {
     if(confirm("Delete this Savings Goal?")) {
        const updated = goals.filter(g => g.id !== id);
        setGoals(updated);
        financeService.saveGoals(updated);
     }
  };

  const getBalance = (accId: string) => {
    const acc = accounts.find(a => a.id === accId);
    if (!acc) return 0;
    
    let bal = (typeof acc.initialBalance === 'number' && !isNaN(acc.initialBalance)) ? acc.initialBalance : 0;
    
    txs.forEach(t => {
      if (t.accountId === accId) {
        if (t.type === 'expense' || t.type === 'transfer') bal -= (t.amount || 0);
        if (t.type === 'income') bal += (t.amount || 0);
      }
      if (t.toAccountId === accId) {
        bal += (t.amount || 0);
      }
    });
    return bal;
  };

  const calculateNetWorth = () => {
    const totalAccounts = accounts.reduce((sum, acc) => sum + getBalance(acc.id), 0);
    const totalGoals = goals.reduce((sum, g) => sum + (g.currentAmount || 0), 0);
    return totalAccounts + totalGoals;
  };

  const getGroupedTxs = () => {
    const relevantTxs = viewingAccId 
       ? txs.filter(t => t.accountId === viewingAccId || t.toAccountId === viewingAccId)
       : txs;

    const groups: {[key: string]: Transaction[]} = {};
    relevantTxs.forEach(t => {
      const d = new Date(t.date).toLocaleDateString();
      if (!groups[d]) groups[d] = [];
      groups[d].push(t);
    });
    return groups;
  };

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthExpense = txs.filter(t => {
    const d = new Date(t.date);
    return t.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  }).reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalIncome = txs.filter(t => t.type === 'income').reduce((sum, t) => sum + (t.amount || 0), 0);
  const totalExpense = txs.filter(t => t.type === 'expense').reduce((sum, t) => sum + (t.amount || 0), 0);
  const netWorth = calculateNetWorth();

  const getAccName = (id: string) => accounts.find(a => a.id === id)?.name || 'Unknown';
  const getGoalName = (id: string) => goals.find(g => g.id === id)?.name || 'Unknown Goal';

  const groupedTxs = getGroupedTxs();
  const sortedDates = Object.keys(groupedTxs).sort((a,b) => new Date(b).getTime() - new Date(a).getTime());
  const displayedDates = sortedDates.slice(0, visibleCount);

  return (
    <div className="space-y-6 w-full animate-page-enter">
      {/* Top Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Monthly Budget */}
        <div className="bg-paper-dark p-4 border-l-4 border-ink relative shadow-md">
           <div className="flex justify-between items-end mb-2 font-typewriter text-black">
             <span className="font-bold">Budget / 预算:</span>
             <div className="flex items-center gap-2">
               <span>RM</span>
               <input 
                 type="number" 
                 value={budget} 
                 onChange={handleBudgetChange} 
                 className="bg-transparent border-b border-gray-600 w-24 text-right focus:outline-none font-bold text-black"
               />
             </div>
           </div>
           <div className="w-full bg-gray-300 h-4 rounded-full overflow-hidden border border-gray-500">
              <div 
                className={`h-full transition-all duration-500 ${monthExpense > budget ? 'bg-red-600' : 'bg-green-600'}`}
                style={{ width: `${Math.min(100, budget > 0 ? (monthExpense / budget) * 100 : 0)}%` }}
              ></div>
           </div>
           <div className="flex justify-between text-xs mt-1 font-typewriter text-gray-800">
              <span>Spent: RM {monthExpense.toFixed(2)}</span>
              <span>{budget > 0 ? ((monthExpense/budget)*100).toFixed(0) : 0}%</span>
           </div>
        </div>

        {/* Net Worth Card */}
        <div className="bg-white p-4 border-l-4 border-green-700 shadow-md flex flex-col justify-center relative overflow-hidden">
           <div className="absolute right-0 top-0 opacity-10 transform translate-x-1/4 -translate-y-1/4 pointer-events-none">
             <PiggyBank size={100} />
           </div>
           <h3 className="font-heading text-lg text-green-800 flex items-center gap-2">
             <TrendingUp size={20}/> Net Worth
           </h3>
           <p className="font-typewriter text-3xl font-bold mt-1 text-ink truncate">
             RM {(netWorth || 0).toFixed(2)}
           </p>
        </div>
      </div>

      {/* Sub Navigation */}
      <div className="flex gap-2 md:gap-4 border-b border-gray-300 overflow-x-auto pb-1 no-scrollbar">
         <button onClick={() => { setSubTab('overview'); setViewingAccId(null); }} className={`pb-2 px-4 font-heading whitespace-nowrap text-sm md:text-base ${subTab === 'overview' && !viewingAccId ? 'border-b-2 border-ink text-ink' : 'text-gray-500'}`}>Overview</button>
         <button onClick={() => { setSubTab('accounts'); setViewingAccId(null); }} className={`pb-2 px-4 font-heading whitespace-nowrap text-sm md:text-base ${subTab === 'accounts' || viewingAccId ? 'border-b-2 border-ink text-ink' : 'text-gray-500'}`}>Accounts Management</button>
      </div>

      {viewingAccId ? (
         <AccountDetailView 
           accId={viewingAccId} 
           accounts={accounts} 
           getBalance={getBalance} 
           txs={txs} 
           onBack={() => setViewingAccId(null)} 
         />
      ) : subTab === 'accounts' ? (
         <AccountManagement 
            accounts={accounts} 
            getBalance={getBalance} 
            refresh={refreshData} 
            onView={(id) => setViewingAccId(id)}
         />
      ) : (
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Entry Form - Collapsible on Mobile */}
            <div className={`bg-white shadow-md border border-gray-300 w-full overflow-hidden transition-all duration-300 ${showForm ? 'max-h-[1200px]' : 'max-h-[60px]'} lg:max-h-none`}>
               <div 
                 className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center cursor-pointer lg:cursor-default"
                 onClick={() => setShowForm(!showForm)}
               >
                  <h3 className="font-typewriter text-lg font-bold flex items-center gap-2 text-black">
                    {editingTxId ? <Edit2 size={16}/> : <Plus size={16}/>} 
                    {editingTxId ? 'Edit Transaction' : 'New Transaction / 记一笔'}
                  </h3>
                  <div className="lg:hidden text-gray-500">
                    {showForm ? <ChevronUp /> : <ChevronDown />}
                  </div>
               </div>
               
               <div className="p-6 pt-2">
                 {/* Cancel Edit Btn */}
                 {editingTxId && <div className="text-right mb-2"><button onClick={() => { setEditingTxId(null); setAmount(''); setDesc(''); }} className="text-red-500 text-xs font-bold uppercase">Cancel Edit</button></div>}

                 <div className="flex gap-1 mb-4">
                   <button onClick={() => setType('expense')} className={`flex-1 py-2 text-xs font-bold font-typewriter border ${type==='expense' ? 'bg-red-700 text-white' : 'bg-white text-gray-600'}`}>EXPENSE</button>
                   <button onClick={() => setType('income')} className={`flex-1 py-2 text-xs font-bold font-typewriter border ${type==='income' ? 'bg-green-700 text-white' : 'bg-white text-gray-600'}`}>INCOME</button>
                   <button onClick={() => setType('transfer')} className={`flex-1 py-2 text-xs font-bold font-typewriter border ${type==='transfer' ? 'bg-blue-700 text-white' : 'bg-white text-gray-600'}`}>TRANSFER</button>
                 </div>

                 <div className="space-y-4">
                   <div className="flex items-center gap-2 border-b border-gray-300 pb-1">
                     <Calendar size={16} className="text-gray-500 shrink-0" />
                     <input type="date" value={txDate} onChange={e => setTxDate(e.target.value)} className="font-typewriter bg-transparent focus:outline-none w-full text-black" />
                   </div>

                   <div className="flex items-center gap-2">
                     <span className="font-heading text-xl text-black">RM</span>
                     <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" className="w-full font-heading text-3xl border-b border-gray-300 focus:outline-none text-black placeholder-gray-400" />
                   </div>
                   
                   <div className="space-y-3">
                      <div>
                        <label className="font-typewriter text-xs text-gray-600 block mb-1">From Account</label>
                        <select value={selectedAcc} onChange={e => setSelectedAcc(e.target.value)} className="w-full font-typewriter p-2 bg-gray-50 border rounded text-sm text-black">
                          <option value="" disabled>Select Acc</option>
                          {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </select>
                      </div>
                      
                      {type !== 'transfer' && (
                        <div>
                          <label className="font-typewriter text-xs text-gray-600 block mb-1">Category</label>
                          <select value={category} onChange={e => setCategory(e.target.value)} className="w-full font-typewriter p-2 bg-gray-50 border rounded text-sm text-black">
                            <option>Food</option><option>Transport</option><option>Shopping</option><option>Bills</option><option>Entertainment</option><option>Health</option><option>Salary</option><option>General</option>
                          </select>
                        </div>
                      )}
                   </div>

                   {type === 'transfer' && (
                     <div className="flex flex-col gap-2 p-3 bg-blue-50 border border-blue-100 rounded">
                         <div className="flex justify-between items-center">
                            <label className="font-typewriter text-xs text-blue-800 font-bold">Transfer To:</label>
                            
                            <div className="flex bg-white rounded border border-blue-200 text-[10px] overflow-hidden">
                              <button onClick={() => setTransferMode('account')} className={`px-2 py-1 ${transferMode === 'account' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>Account</button>
                              <button onClick={() => setTransferMode('goal')} className={`px-2 py-1 ${transferMode === 'goal' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>Goal</button>
                            </div>
                         </div>
                         
                         {transferMode === 'goal' ? (
                           <div>
                             {goals.length > 0 ? (
                               <select value={targetGoal} onChange={e => setTargetGoal(e.target.value)} className="w-full font-typewriter p-2 bg-white border rounded text-sm text-black">
                                 <option value="" disabled>Select Savings Goal</option>
                                 {goals.map(g => <option key={g.id} value={g.id}>{g.name} (Cur: {g.currentAmount})</option>)}
                               </select>
                             ) : (
                               <div className="text-xs text-red-500 font-typewriter">No goals set. Add one below.</div>
                             )}
                           </div>
                         ) : (
                           <select value={targetAcc} onChange={e => setTargetAcc(e.target.value)} className="w-full font-typewriter p-2 bg-white border rounded text-sm text-black">
                             <option value="">Select Account...</option>
                             {accounts.filter(a => a.id !== selectedAcc).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                           </select>
                         )}
                     </div>
                   )}

                   <input type="text" value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Description..." className="w-full font-handwriting text-xl border-b border-gray-300 focus:outline-none mt-2 text-black placeholder-gray-400" />
                   
                   <button onClick={saveTx} className="w-full bg-ink text-white font-heading py-3 mt-2 hover:bg-gray-800 shadow-lg rounded-sm">
                     {editingTxId ? 'Update' : 'Record'}
                   </button>
                 </div>

                 {/* Goals Mini-Manager */}
                 <div className="mt-8 pt-4 border-t border-dashed border-gray-400">
                    <h4 className="font-heading text-sm text-gray-700 mb-2 flex items-center gap-2"><PiggyBank size={14}/> Savings Goals</h4>
                    <div className="space-y-2">
                      {goals.map(g => (
                         <div key={g.id} className="text-xs font-typewriter flex justify-between bg-gray-50 p-2 border border-gray-100 items-center text-black">
                            <div>
                               <span className="font-bold">{g.name}</span>
                               <div className="text-green-700">RM{g.currentAmount} / RM{g.targetAmount}</div>
                            </div>
                            <button onClick={() => deleteGoal(g.id)} className="text-red-500 px-2 hover:text-red-700">
                              <Trash2 size={12} />
                            </button>
                         </div>
                      ))}
                      <div className="flex gap-2 mt-2">
                         <input placeholder="Goal Name" value={newGoalName} onChange={e=>setNewGoalName(e.target.value)} className="w-1/3 border p-1 text-xs text-black" />
                         <input placeholder="Target" type="number" value={newGoalTarget} onChange={e=>setNewGoalTarget(e.target.value)} className="w-1/3 border p-1 text-xs text-black" />
                         <button onClick={addGoal} className="bg-green-600 text-white text-xs px-2 rounded">Add</button>
                      </div>
                    </div>
                 </div>
               </div>
            </div>

            {/* List & Chart */}
            <div className="space-y-6 w-full min-w-0">
               <div className="bg-paper p-4 shadow-inner border border-gray-200">
                  <div className="h-40 w-full">
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie data={[{name:'Inc', value:totalIncome}, {name:'Exp', value:totalExpense}]} cx="50%" cy="50%" innerRadius={30} outerRadius={50} paddingAngle={5} dataKey="value">
                            <Cell fill="#4caf50" /><Cell fill="#f44336" />
                          </Pie>
                          <RechartsTooltip />
                        </PieChart>
                      </ResponsiveContainer>
                  </div>
                  <div className="text-center font-typewriter text-xs mt-2 text-black">
                     In: <span className="text-green-700">RM{totalIncome.toFixed(2)}</span> | Out: <span className="text-red-700">RM{totalExpense.toFixed(2)}</span>
                  </div>
               </div>

               <div className="bg-white p-4 shadow-md rounded border border-gray-200 min-h-[500px]">
                  <h3 className="font-heading text-xl mb-4 border-b-2 border-gray-100 pb-2 flex items-center gap-2 text-black sticky top-0 bg-white z-10">
                    <Calendar size={18} /> History
                  </h3>
                  
                  {displayedDates.map(dateStr => (
                    <div key={dateStr} className="mb-6">
                       <div className="font-typewriter text-xs text-gray-500 font-bold uppercase mb-2 ml-1 bg-gray-100 inline-block px-1">{dateStr}</div>
                       <div className="space-y-2">
                        {groupedTxs[dateStr].map(t => (
                          <div key={t.id} className="flex justify-between items-center bg-gray-50 p-3 rounded hover:bg-gray-100 transition-colors group border border-gray-100 relative pr-16 md:pr-3">
                              <div className="flex-1 min-w-0">
                                <div className="font-heading text-lg leading-tight truncate text-ink">{t.description}</div>
                                <div className="text-[10px] font-typewriter text-gray-700 mt-1 flex flex-col gap-0.5">
                                    <span className="bg-gray-200 w-max px-1.5 rounded-sm">{t.category}</span>
                                    {t.type === 'expense' && <span className="text-red-500 truncate">From: {getAccName(t.accountId)}</span>}
                                    {t.type === 'income' && <span className="text-green-700 truncate">To: {getAccName(t.accountId)}</span>}
                                    {t.type === 'transfer' && (
                                      <span className="text-blue-600 flex items-center gap-1 flex-wrap">
                                          {getAccName(t.accountId)} <ArrowRightLeft size={8} /> {t.toGoalId ? getGoalName(t.toGoalId) : getAccName(t.toAccountId!)}
                                      </span>
                                    )}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className={`font-bold font-typewriter text-sm ${t.type==='income'?'text-green-700':t.type==='expense'?'text-red-600':'text-blue-700'}`}>
                                  {t.type==='expense' ? '-' : t.type==='income' ? '+' : ''}RM{(t.amount || 0).toFixed(2)}
                                </div>
                              </div>
                              <div className="absolute top-2 right-2 flex flex-col md:flex-row gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => editTx(t)} className="text-blue-500 bg-white p-1 rounded border shadow-sm"><Edit2 size={12} /></button>
                                <button onClick={() => deleteTx(t.id)} className="text-red-500 bg-white p-1 rounded border shadow-sm"><Trash2 size={12} /></button>
                              </div>
                          </div>
                        ))}
                       </div>
                    </div>
                  ))}
                  
                  {visibleCount < sortedDates.length && (
                    <div className="text-center pt-4 border-t border-gray-100">
                       <button onClick={() => setVisibleCount(p => p + 20)} className="font-typewriter text-xs text-gray-600 underline flex items-center justify-center gap-1 mx-auto hover:text-ink">
                         <ChevronDown size={14} /> Load More
                       </button>
                    </div>
                  )}
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

// ... AccountManagement and AccountDetailView remain mostly same but integrated below for completeness
const AccountManagement: React.FC<{accounts: Account[], getBalance: (id:string)=>number, refresh: ()=>void, onView: (id:string)=>void}> = ({ accounts, getBalance, refresh, onView }) => {
   const [name, setName] = useState('');
   const [type, setType] = useState<Account['type']>('bank');
   const [bal, setBal] = useState('0');
   const [isLiab, setIsLiab] = useState(false);
   const [editingId, setEditingId] = useState<string | null>(null);

   const saveAccount = () => {
      if(!name) return;
      const accs = financeService.getAccounts();
      const parsedBal = parseFloat(bal);
      const newAcc: Account = { 
        id: editingId || Date.now().toString(), 
        name, 
        type, 
        initialBalance: isNaN(parsedBal) ? 0 : parsedBal, 
        isLiability: isLiab 
      };

      if (editingId) {
        financeService.saveAccounts(accs.map(a => a.id === editingId ? newAcc : a));
      } else {
        financeService.saveAccounts([...accs, newAcc]);
      }
      
      setEditingId(null);
      setName('');
      setBal('0');
      setIsLiab(false);
      refresh();
   };

   const editAccount = (acc: Account) => {
      setEditingId(acc.id);
      setName(acc.name);
      setType(acc.type);
      setBal((acc.initialBalance || 0).toString());
      setIsLiab(!!acc.isLiability);
      window.scrollTo({top: 0, behavior: 'smooth'});
   };

   const del = (id: string) => {
      if(confirm("Delete Account?")) {
         const accs = financeService.getAccounts().filter(a => a.id !== id);
         financeService.saveAccounts(accs);
         refresh();
      }
   };

   return (
      <div className="space-y-8 animate-fade-in w-full">
         <div className="bg-gray-50 p-4 border border-gray-200 relative">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                   <label className="text-xs font-typewriter text-gray-700">Name</label>
                   <input value={name} onChange={e=>setName(e.target.value)} className="w-full border p-2 rounded text-black" placeholder="e.g. Maybank" />
                </div>
                <div>
                   <label className="text-xs font-typewriter text-gray-700">Type</label>
                   <select value={type} onChange={e=>setType(e.target.value as any)} className="w-full border p-2 rounded text-black">
                      <option value="cash">Cash</option><option value="bank">Bank</option><option value="wallet">E-Wallet</option><option value="credit">Credit Card</option>
                   </select>
                </div>
                <div>
                   <label className="text-xs font-typewriter text-gray-700">Initial RM</label>
                   <input type="number" value={bal} onChange={e=>setBal(e.target.value)} className="w-full border p-2 rounded text-black" />
                </div>
                <div className="flex gap-2">
                   <button onClick={saveAccount} className="bg-ink text-white p-2 rounded flex-1 flex items-center justify-center gap-2">
                     {editingId ? <Save size={16}/> : <Plus size={16}/>} 
                     {editingId ? 'Update' : 'Add'}
                   </button>
                   {editingId && <button onClick={() => setEditingId(null)} className="text-red-500 text-xs underline">Cancel</button>}
                </div>
                <div className="col-span-1 md:col-span-4 flex items-center gap-2">
                   <input type="checkbox" checked={isLiab} onChange={e=>setIsLiab(e.target.checked)} id="liab" />
                   <label htmlFor="liab" className="text-xs text-gray-700">This is a debt account (Credit Card / Loan)</label>
                </div>
            </div>
         </div>

         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {accounts.map(acc => {
               const balance = getBalance(acc.id);
               return (
                  <div key={acc.id} onClick={() => onView(acc.id)} className="bg-white p-6 shadow-lg border-t-4 border-ink cursor-pointer hover:translate-y-[-4px] transition-transform relative group">
                     <div className="absolute top-2 right-2 flex gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                        <button onClick={() => editAccount(acc)} className="text-blue-500 bg-gray-100 p-1 rounded hover:bg-blue-100"><Edit2 size={16}/></button>
                        <button onClick={() => del(acc.id)} className="text-red-500 bg-gray-100 p-1 rounded hover:bg-red-100"><Trash2 size={16}/></button>
                     </div>
                     <div className="flex items-center gap-2 mb-4 text-gray-600">
                        {acc.type === 'cash' ? <Wallet /> : <CreditCard />}
                        <span className="font-typewriter text-xs uppercase">{acc.type}</span>
                     </div>
                     <h3 className="font-heading text-xl text-ink">{acc.name}</h3>
                     <p className={`font-typewriter text-2xl mt-2 font-bold ${balance < 0 ? 'text-red-600' : 'text-green-700'}`}>RM {(balance || 0).toFixed(2)}</p>
                     {acc.isLiability && <span className="text-[10px] bg-red-100 text-red-800 px-1 rounded absolute bottom-2 right-2">DEBT</span>}
                  </div>
               );
            })}
         </div>
      </div>
   );
};

const AccountDetailView: React.FC<{accId: string, accounts: Account[], getBalance: (id:string)=>number, txs: Transaction[], onBack: ()=>void}> = ({ accId, accounts, getBalance, txs, onBack }) => {
   const acc = accounts.find(a => a.id === accId);
   if (!acc) return null;

   const accTxs = txs.filter(t => t.accountId === accId || t.toAccountId === accId);
   
   return (
      <div className="animate-fade-in bg-white p-4 md:p-6 shadow-xl border border-gray-200 w-full overflow-hidden">
         <button onClick={onBack} className="mb-4 text-xs font-typewriter underline flex items-center gap-1 text-gray-700 hover:text-black"><ArrowRightLeft size={12}/> Back to Accounts</button>
         
         <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b-2 border-ink pb-4 mb-6 gap-4">
            <div>
               <h2 className="font-heading text-3xl text-ink">{acc.name}</h2>
               <span className="font-typewriter text-gray-600 text-sm uppercase">{acc.type} Account</span>
            </div>
            <div className="text-left md:text-right">
               <div className="text-xs text-gray-600">Current Balance</div>
               <div className="font-typewriter text-3xl font-bold text-black">RM {getBalance(accId).toFixed(2)}</div>
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full font-typewriter text-sm min-w-[500px]">
               <thead>
                  <tr className="bg-gray-100 text-left text-gray-700">
                     <th className="p-2">Date</th>
                     <th className="p-2">Desc</th>
                     <th className="p-2">Category</th>
                     <th className="p-2 text-right">Amount</th>
                  </tr>
               </thead>
               <tbody>
                  {accTxs.map(t => {
                     const isIn = t.type === 'income' || t.toAccountId === accId;
                     return (
                        <tr key={t.id} className="border-b border-gray-100 text-black">
                           <td className="p-2">{new Date(t.date).toLocaleDateString()}</td>
                           <td className="p-2">{t.description}</td>
                           <td className="p-2 text-xs text-gray-600">{t.type === 'transfer' ? 'Transfer' : t.category}</td>
                           <td className={`p-2 text-right font-bold ${isIn ? 'text-green-700' : 'text-red-700'}`}>
                              {isIn ? '+' : '-'}RM{(t.amount || 0).toFixed(2)}
                           </td>
                        </tr>
                     )
                  })}
               </tbody>
            </table>
         </div>
      </div>
   );
};

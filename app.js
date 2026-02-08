// - - - - - - - - - - - CONSTANTES - - - - - - - - - - - 

const inputNewTask = document.getElementById("novaTasca");
const buttonAddTask = document.getElementById("afegirBtn");
const buttonExport = document.getElementById("exportarBtn");
const inputImport = document.getElementById("importarInput");
const listTask = document.getElementById("llistaTasques");
const buttonImport = document.getElementById("importarBtn")



// - - - - - - - - - - - FUNCIONES INTERNAS - - - - - - - - - - - 

function saveTasks() {   //   Guarda los cambios en localStorage
    const taskList = [];

    const allTasks = document.querySelectorAll("#llistaTasques li");   //   Extrae todos los elementos "li" que tenagan el id de llistaTasques

    allTasks.forEach(function (li) {   // Para cada elemento de la lista allTask realiza la función con el parámetro li que se le pasa

        const task = {   // Crea un diccionario con los valores de li
            text: li.querySelector(".tasca-text").textContent,
            completed: li.classList.contains("completada")
        };

        taskList.push(task);   //   Añade ese diccionario a la taskList
    });

    localStorage.setItem("Tasks", JSON.stringify(taskList));   //   Agrega la taskList al local storage con la clave "Tasks" en formato JSON
}


function renderTasks (task) {   //   Crea la tarea con un parámetro que se le pase al momento de llamar a la función (task en este caso)

    //   Se crean elementos y se guardan como constantes
    const li = document.createElement("li");
    const p = document.createElement("p");
    const buttonDelete = document.createElement("button");

    //   Se modifican los valores de los elementos
    p.className = "tasca-text";
    p.textContent = task.text || task;
    p.addEventListener("click", toggleCompleted);   //   <= toggleCompleted es una función que he creado yo (se define abajo)

    buttonDelete.className = "eliminarBtn";
    buttonDelete.textContent = "Eliminar";
    buttonDelete.addEventListener("click", deleteTask);

    //   Si la clave "completed" de la tarea es true, se añade le asigna la clase "completada" para que su diseño cambie
    if (task.completed === true) {
        li.classList.add("completada");
    }

    //   Se añaden los elementos creados dentro del li
    li.appendChild(p);
    li.appendChild(buttonDelete);
    listTask.appendChild(li);
}


//   Esta función carga las tareas del localStorage en una lista y con cada una de ellas le aplica la función renderTask pasándole el parámetro task ***
function loadTasks() {
    const storedTasks = localStorage.getItem("Tasks");
    const taskList = JSON.parse(storedTasks);

    taskList.forEach(task => renderTasks(task)); // *** <= forEach es el bucle que indica que por cada elemento de la lista, lo renombre como task y le pase task a la función renderTasks
}



// - - - - - - - - - - - FUNCIONES - - - - - - - - - - - 

function addTask() {   //    Añade una nueva tarea
    if (inputNewTask.value !== "") {
        const task = inputNewTask.value

        renderTasks(task);   // Llama a la función renderTask
        saveTasks();        // - - - Guarda los cambios - - -
        
        inputNewTask.value = "";   
    }

    else {
        alert("No puedes dejar este campo vacío")
        return;
    }
}


function toggleCompleted() {   //  Cambia la clase del elemento a "completada" camnbiando el diseño
    this.parentElement.classList.toggle("completada");
    saveTasks();
}


function deleteTask() {
    this.parentElement.remove();
    saveTasks();
}


function exportToXML() {   //   Esta función permite crear un documento xml a partir de los datos guardados en el localStorage
    const storedTasks = localStorage.getItem("Tasks");
    const taskList = JSON.parse(storedTasks);

    console.log(taskList.length)

    if (taskList.length === 0) {
        alert("No puedes generar un archivo sin tareas")
        return;
    }

    let xmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xmlContent += '<tasks>\n';   //   Esto en realidad se puede hacer directamente en la declaración de la variable, pero así se lee mejor, lo que hace es crear el encabezado del documento xml

    taskList.forEach(function (task) {   //   Por cada task de taskList; crea un elemento o nodo task con el atributo completed="(el valor que tenga task.completed)", luego al alemento le pone el valor de task.text y finalmente cierra el nodo.
        xmlContent += '    <task completed="' + task.completed + '">';
        xmlContent += task.text;
        xmlContent += '</task>\n';
    });

    xmlContent += '</tasks>';   //   Cierra la etiqueta principal, finalizando el documento xml

    let blob = new Blob([xmlContent], { type: "text/xml" });   //   Crea un archivo descargable con el valor de xmlContent de tipo xml
    let url = URL.createObjectURL(blob);   //   Crea la url del archivo descargable

    //   Crea el enlace al archivo descargable
    let a = document.createElement("a");
    a.href = url;
    a.download = "tasksList.xml";
    document.body.appendChild(a);

    a.click();   //   Fuerza la descarga
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}


function importXml () {
    let file = inputImport.files[0];   //   Se declara file como el valor del primer elemento subido por el usuario dentro del input

    if (!file) {
        alert("Selecciona primero un fichero XML.")
        return;   //   Si no existe ningun elemento manda la alerta
    }

    let reader = new FileReader();   //   Se declara un fileReader
    reader.onload = function(element) {   //   Se declara una función en cuanto termina de cargar el archivo
        let xmlText = element.target.result;   //   Se obtiene el texto del archivo
        let parser = new DOMParser();   //   Se convierte en un texto
        let xmlDoc = parser.parseFromString(xmlText, "application/xml");   //   Se transforma el texto a un documento xml manipulable

        const taskNodes = Array.from(xmlDoc.getElementsByTagName("task"));   //   taskNodes se declara como una lista de los elementos con el TagName "task" del xmlDoc 

        let tasks = [];

        taskNodes.forEach(taskNode => {   //   Por cada elemento dentro de la lista taskNodes se crea un elemento task clave-valor ("diccionario") con los valores del texto y el estado de la tarea
            const task = {
                text: taskNode.textContent,
                completed: taskNode.getAttribute("completed") === "true"
            }

            tasks.push(task)   //   Se añade el elemento a la lista tasks
        })

        localStorage.setItem("Tasks", JSON.stringify(tasks));   //   Una vez añadidos todas las tareas a la lista, se las guarda en el localStorage con la clave "Tasks" en formato JSON

    }

    reader.readAsText(file);
    alert('Se importó el archivo xml, pulsa "Importar XML"');

    // Para este punto las tareas no se han reenderizado, por lo que es necesario pulasr el botón de importar para ejecutar la función loadTasks
}



// - - - - - - - - - - - LISTENERS - - - - - - - - - - - 

buttonAddTask.addEventListener("click", addTask);
buttonImport.addEventListener("click", loadTasks);
document.addEventListener("DOMContentLoaded", loadTasks);

buttonExport.addEventListener("click", exportToXML);
inputImport.addEventListener("change", importXml);

document.addEventListener("keydown", function(keylog) {
  if (keylog.key === "Enter") {
    addTask();
  }
});
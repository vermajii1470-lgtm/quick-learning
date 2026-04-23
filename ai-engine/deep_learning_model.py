import tensorflow as tf
import pandas as pd

data=pd.read_csv("dataset.csv")

X=data[['score','timeSpent']]
y=data['courseId']

model=tf.keras.Sequential([
tf.keras.layers.Dense(32,activation='relu'),
tf.keras.layers.Dense(16,activation='relu'),
tf.keras.layers.Dense(1)
])

model.compile(
optimizer='adam',
loss='mse'
)

model.fit(X,y,epochs=10)

print("Model trained")